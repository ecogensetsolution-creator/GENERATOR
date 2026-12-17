import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { MongoClient } from 'mongodb';
import { appendFile, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { homeSections } from '../../frontend/src/homeContent.js';
import { aboutLinks, aboutSections } from '../../frontend/src/aboutContent.js';
import { contactFields } from '../../frontend/src/contactContent.js';
import { layoutFields, logoMaxBytes } from '../../frontend/src/siteLayout.js';
import { blogPhotoMaxBytes } from '../../frontend/src/blogContent.js';

const app = express();
const port = process.env.PORT || 4000;
const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, '../data');
const uploadDir = path.resolve(here, '../uploads');
const onVercel = process.env.VERCEL === '1';
if (!onVercel) {
  await Promise.all([mkdir(dataDir, { recursive: true }), mkdir(uploadDir, { recursive: true })]);
}
const inquiriesPath = path.join(dataDir, 'inquiries.jsonl');
const mongoUri = process.env.MONGODB_URI;
let submissions;
let pages;
let blogPosts;
if (mongoUri) {
  try {
    const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 10000 });
    const database = client.db(process.env.MONGODB_DB || 'generator');
    await database.command({ ping: 1 });
    submissions = database.collection('submissions');
    pages = database.collection('pages');
    blogPosts = database.collection('blogPosts');
    console.log('MongoDB connection verified.');
  } catch (error) {
    console.error(`MongoDB connection failed (${error.name}). Check MONGODB_URI and Atlas access.`);
    if (!onVercel) process.exit(1);
  }
}

async function saveSubmission(submission) {
  if (submissions) {
    await submissions.insertOne({ ...submission });
    return;
  }
  if (onVercel) throw new Error('MongoDB is unavailable.');
  await appendFile(inquiriesPath, `${JSON.stringify(submission)}\n`, 'utf8');
}

const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
app.use(cors({ origin: frontendOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.mimetype);
    cb(allowed ? null : new Error('CV must be a PDF or Word document.'), allowed);
  },
});

app.get('/api/health', (_req, res) => {
  if (onVercel && !submissions) {
    return res.status(503).json({ status: 'unavailable', database: 'disconnected' });
  }
  res.json({ status: 'ok', service: 'Exergy3 API', database: submissions ? 'connected' : 'local' });
});
const adminCookie = 'genset_admin_session';
const adminSessionLifetime = 8 * 60 * 60 * 1000;
const adminCookieOptions = { httpOnly: true, secure: onVercel, sameSite: 'strict', path: '/api/admin' };
const digest = (value) => crypto.createHash('sha256').update(value).digest();
const secureEqual = (left, right) => crypto.timingSafeEqual(digest(left), digest(right));

function requireAdmin(req, res, next) {
  res.set('Cache-Control', 'no-store');
  const localAddresses = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];
  const email = process.env.GENSET_ADMIN_EMAIL;
  const password = onVercel
    ? process.env.GENSET_ADMIN_PRODUCTION_PASSWORD
    : process.env.GENSET_ADMIN_PASSWORD;
  const hasAdminAccess = onVercel
    ? req.hostname === 'admin.ecogensetsolution.com' && email
    : localAddresses.includes(req.socket.remoteAddress);
  if (!hasAdminAccess || !password) return res.sendStatus(404);
  const origin = req.get('origin');
  if (origin && origin !== (onVercel ? 'https://admin.ecogensetsolution.com' : frontendOrigin)) {
    return res.sendStatus(403);
  }

  const expected = email
    ? 'Basic ' + Buffer.from(email + ':' + password, 'utf8').toString('base64')
    : 'Bearer ' + password;
  const sign = (expiresAt) => crypto.createHmac('sha256', password)
    .update(`genset-admin:${email ?? ''}:${expiresAt}`).digest('hex');
  const authorization = req.get('authorization');
  if (authorization) {
    if (!secureEqual(authorization, expected)) {
      return res.status(401).json({ error: 'Incorrect admin email or password.' });
    }
    const expiresAt = Date.now() + adminSessionLifetime;
    res.cookie(adminCookie, `${expiresAt}.${sign(expiresAt)}`, {
      ...adminCookieOptions, maxAge: adminSessionLifetime,
    });
    return next();
  }
  const session = req.get('cookie')?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${adminCookie}=`))?.slice(adminCookie.length + 1);
  const match = /^(\d{13})\.([a-f0-9]{64})$/.exec(session ?? '');
  if (match && Number(match[1]) > Date.now() && secureEqual(match[2], sign(match[1]))) return next();
  return res.status(401).json({ error: 'Sign in to continue.' });
}

app.post('/api/admin/logout', requireAdmin, (_req, res) => {
  res.clearCookie(adminCookie, adminCookieOptions).sendStatus(204);
});

const blogPostsPath = path.join(dataDir, 'blog-posts.jsonl');

async function localBlogPosts() {
  const contents = await readFile(blogPostsPath, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return '';
    throw error;
  });
  const revisions = contents.split('\n').filter((line) => line.trim()).map((line) => JSON.parse(line));
  const deletedIds = new Set(revisions.filter((post) => post.deleted).map((post) => post.id));
  return [...new Map(revisions.filter((post) => !deletedIds.has(post.id)).map((post) => [post.id, post])).values()].reverse();
}

app.get('/api/blog', async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  try {
    if (req.query.post !== undefined) {
      const id = req.query.post;
      if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) return res.sendStatus(404);
      if (!blogPosts && onVercel) return res.status(503).json({ error: 'Blog posts are temporarily unavailable.' });
      const record = blogPosts
        ? await blogPosts.findOne({ id }, { projection: { _id: 0, photo: 0 } })
        : (await localBlogPosts()).find((entry) => entry.id === id);
      if (!record) return res.sendStatus(404);
      const { photo, ...post } = record;
      return res.json(post);
    }
    if (req.query.photo !== undefined) {
      const id = req.query.photo;
      if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) return res.sendStatus(404);
      const post = blogPosts
        ? await blogPosts.findOne({ id }, { projection: { photo: 1 } })
        : !onVercel && (await localBlogPosts()).find((entry) => entry.id === id);
      if (!post?.photo) return res.sendStatus(404);
      const [metadata, encoded] = post.photo.split(',');
      return res.type(metadata.slice(5, -7)).send(Buffer.from(encoded, 'base64'));
    }
    if (blogPosts) {
      const posts = await blogPosts.find({}, { projection: { _id: 0, photo: 0 } }).sort({ publishedAt: -1 }).toArray();
      return res.json({ posts });
    }
    if (onVercel) return res.status(503).json({ error: 'Blog posts are temporarily unavailable.' });
    const posts = await localBlogPosts();
    res.json({ posts: posts.map(({ photo, ...post }) => post) });
  } catch (error) {
    next(error);
  }
});

async function saveBlogPost(req, res, next) {
  const { id, title, body, formatted = false, photo, photoAlt = '' } = req.body ?? {};
  const editing = req.method === 'PUT';
  if (editing && (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id))) return res.sendStatus(404);
  if ([[title, 120], [body, 10000]].some(([value, limit]) =>
    typeof value !== 'string' || !value.trim() || value.length > limit)) {
    return res.status(400).json({ error: 'Enter a title and article within the character limits.' });
  }
  if (typeof formatted !== 'boolean' || (photo !== undefined && photo !== '' && !validRasterImage(photo, blogPhotoMaxBytes))) {
    return res.status(400).json({ error: 'Choose a valid photo up to 640 KB and enter its description.' });
  }
  try {
    if (!blogPosts && onVercel) return res.status(503).json({ error: 'Blog publishing is temporarily unavailable.' });
    const existing = editing && (blogPosts
      ? await blogPosts.findOne({ id })
      : (await localBlogPosts()).find((entry) => entry.id === id));
    if (editing && !existing) return res.sendStatus(404);
    const image = photo ?? existing?.photo;
    if (image && (typeof photoAlt !== 'string' || !photoAlt.trim() || photoAlt.length > 160)) {
      return res.status(400).json({ error: 'Enter a photo description up to 160 characters.' });
    }
    const now = new Date().toISOString();
    const post = {
      id: editing ? id : crypto.randomUUID(),
      title: title.trim(),
      body: body.trim(),
      formatted,
      publishedAt: existing?.publishedAt ?? now,
    };
    if (editing) post.updatedAt = now;
    if (image) post.photoAlt = photoAlt.trim();
    const record = image ? { ...post, photo: image } : post;
    if (blogPosts && editing) {
      const updated = await blogPosts.replaceOne({ id, updatedAt: existing.updatedAt ?? null }, record);
      if (!updated.matchedCount) return res.status(409).json({ error: 'This post changed while saving. Reload it and try again.' });
    } else if (blogPosts) {
      await blogPosts.insertOne({ ...record });
    } else {
      await appendFile(blogPostsPath, `${JSON.stringify(record)}\n`, 'utf8');
    }
    res.status(editing ? 200 : 201).json(post);
  } catch (error) {
    next(error);
  }
}

app.post('/api/admin/blog', requireAdmin, saveBlogPost);
app.put('/api/admin/blog', requireAdmin, saveBlogPost);
app.delete('/api/admin/blog', requireAdmin, async (req, res, next) => {
  const { id } = req.query;
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) return res.sendStatus(404);
  try {
    if (blogPosts) {
      await blogPosts.deleteOne({ id });
    } else if (onVercel) {
      return res.status(503).json({ error: 'Blog posts are temporarily unavailable.' });
    } else if ((await localBlogPosts()).some((post) => post.id === id)) {
      await appendFile(blogPostsPath, `${JSON.stringify({ id, deleted: true })}\n`, 'utf8');
    }
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});

const pageNames = new Set(['home', 'about', 'blog', 'contact', 'services', 'quote', 'solutions', 'industries', 'projects', 'annandale', 'careers', 'news', 'header', 'footer']);
const contentPath = (name) => path.join(dataDir, `page-${name}.json`);

app.get('/api/pages/:name', async (req, res, next) => {
  const { name } = req.params;
  if (!pageNames.has(name)) return res.sendStatus(404);
  res.set('Cache-Control', 'no-store');
  try {
    if (pages) {
      const savedPage = await pages.findOne({ _id: name });
      if (savedPage || onVercel) return res.json(savedPage?.content ?? null);
    }
    const content = await readFile(contentPath(name), 'utf8');
    res.json(JSON.parse(content));
  } catch (error) {
    if (error.code === 'ENOENT') return res.json(null);
    next(error);
  }
});

function validRasterImage(value, maxBytes) {
  if (typeof value !== 'string' || value.length > 4 * Math.ceil(maxBytes / 3) + 32) return false;
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return false;
  const [, type, encoded] = match;
  const bytes = Buffer.from(encoded, 'base64');
  if (bytes.length > maxBytes || bytes.toString('base64') !== encoded) return false;
  if (type === 'png') return bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  if (type === 'jpeg') return bytes.subarray(0, 3).toString('hex') === 'ffd8ff';
  return bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
}

app.put('/api/admin/pages/:name', requireAdmin, async (req, res, next) => {
  const { name } = req.params;
  if (!pageNames.has(name)) return res.sendStatus(404);
  if (Object.hasOwn(layoutFields, name)) {
    const { layout } = req.body ?? {};
    if (!layout || typeof layout !== 'object' || Array.isArray(layout)) {
      return res.status(400).json({ error: 'Enter the layout settings.' });
    }
    const values = {};
    for (const key of Object.keys(layoutFields[name])) {
      const value = layout[key];
      const limit = key === 'logo' || key === 'creditUrl' ? 500 : 160;
      if (typeof value !== 'string' || !value.trim() || value.length > limit) {
        return res.status(400).json({ error: 'Complete the layout settings within the character limits.' });
      }
      values[key] = value.trim();
    }
    const httpsUrl = (value) => URL.canParse(value) && new URL(value).protocol === 'https:';
    if (!/^\/images\/[\w./-]+$/.test(values.logo) && !httpsUrl(values.logo)) {
      return res.status(400).json({ error: 'Use a site image path or an HTTPS logo URL.' });
    }
    const { logoImage = '' } = layout;
    if (logoImage !== '' && !validRasterImage(logoImage, logoMaxBytes)) {
      return res.status(400).json({ error: 'Upload a valid PNG, JPG or WebP logo up to 256 KB.' });
    }
    if (logoImage) values.logoImage = logoImage;
    if (name === 'footer' && (!httpsUrl(values.creditUrl)
      || !/^\+?[\d(). -]+$/.test(values.phone)
      || !/^\d{7,15}$/.test(values.phone.replace(/\D/g, '')))) {
      return res.status(400).json({ error: 'Enter a valid footer phone number and HTTPS designer website.' });
    }
    return savePageContent(name, { layout: values }, res, next);
  }
  const { heading, subtitle, body, sections = [] } = req.body ?? {};
  const fields = [[heading, 100], [subtitle, 120], [body, 5000]];
  if (fields.some(([value, max]) => typeof value !== 'string' || !value.trim() || value.length > max)) {
    return res.status(400).json({ error: 'Complete all fields within their character limits.' });
  }
  const content = { heading: heading.trim(), subtitle: subtitle.trim(), body: body.trim() };
  if (!Array.isArray(sections) || sections.length > 12 || sections.some((section) =>
    [[section?.heading, 120], [section?.body, 5000]].some(([value, limit]) =>
      typeof value !== 'string' || !value.trim() || value.length > limit))) {
    return res.status(400).json({ error: 'Complete the heading and text for each additional section.' });
  }
  content.sections = sections.map((section) => ({ heading: section.heading.trim(), body: section.body.trim() }));
  const sectionSettings = name === 'about' ? aboutSections : homeSections;
  const settingsKey = name === 'about' ? 'aboutSections' : 'homeSections';
  if ((name === 'home' || name === 'about') && req.body[settingsKey] !== undefined) {
    const updates = req.body[settingsKey];
    const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
    if (!isObject(updates)) return res.status(400).json({ error: 'Invalid page sections.' });
    content[settingsKey] = {};
    for (const [sectionId, fields] of Object.entries(updates)) {
      if (!Object.hasOwn(sectionSettings, sectionId) || !isObject(fields)) {
        return res.status(400).json({ error: 'Choose an existing page section.' });
      }
      const defaults = sectionSettings[sectionId][1];
      const values = {};
      for (const [field, value] of Object.entries(fields)) {
        if (!Object.hasOwn(defaults, field)
          || (typeof defaults[field] === 'number'
            ? !Number.isInteger(value) || value < 1 || value > 47
            : typeof value !== 'string' || !value.trim() || value.length > 1000)) {
          return res.status(400).json({ error: 'Enter valid text or select a photo from the fleet library.' });
        }
        if (name === 'about' && field === 'buttonLink' && !Object.hasOwn(aboutLinks, value)) {
          return res.status(400).json({ error: 'Choose a button destination from the list.' });
        }
        values[field] = typeof value === 'string' ? value.trim() : value;
      }
      content[settingsKey][sectionId] = values;
    }
  }
  if (name === 'services') {
    const { heroPhoto, galleryPhotos } = req.body;
    const isFleetPhoto = (number) => Number.isInteger(number) && number >= 1 && number <= 47;
    if ((heroPhoto !== undefined && !isFleetPhoto(heroPhoto))
      || (galleryPhotos !== undefined && (!Array.isArray(galleryPhotos) || galleryPhotos.length > 47 || !galleryPhotos.every(isFleetPhoto)))) {
      return res.status(400).json({ error: 'Choose images from the Services photo library.' });
    }
    if (heroPhoto !== undefined) content.heroPhoto = heroPhoto;
    if (galleryPhotos !== undefined) content.galleryPhotos = [...new Set(galleryPhotos)];
  }
  if (name === 'contact') {
    const { businessEmail = '' } = req.body;
    if (typeof businessEmail !== 'string' || businessEmail.length > 254
      || (businessEmail.trim() && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(businessEmail.trim()))) {
      return res.status(400).json({ error: 'Enter a valid business email address.' });
    }
    content.businessEmail = businessEmail.trim();
    const { contactDetails } = req.body;
    if (contactDetails !== undefined) {
      if (!contactDetails || typeof contactDetails !== 'object' || Array.isArray(contactDetails)) {
        return res.status(400).json({ error: 'Invalid Contact Us settings.' });
      }
      content.contactDetails = {};
      for (const [key, value] of Object.entries(contactDetails)) {
        if (!Object.hasOwn(contactFields, key) || typeof value !== 'string' || value.length > 1000) {
          return res.status(400).json({ error: 'Enter valid Contact Us details.' });
        }
        const cleaned = value.trim();
        if (key.startsWith('phone')) {
          const digits = cleaned.replace(/\D/g, '');
          if (value.length > 30 || (cleaned && (!/^\+?[\d(). -]+$/.test(cleaned) || digits.length < 7 || digits.length > 15))) {
            return res.status(400).json({ error: 'Enter a valid rental phone number.' });
          }
        } else if (key === 'emailGmail' || key === 'emailYahoo') {
          if (value.length > 254 || (cleaned && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(cleaned))) {
            return res.status(400).json({ error: 'Enter a valid business email address.' });
          }
        } else if (key === 'enquiryOptions') {
          const options = cleaned.split(/\r?\n/).map((option) => option.trim()).filter(Boolean);
          if (!options.length || options.some((option) => option.length > 100)) {
            return res.status(400).json({ error: 'Enter at least one enquiry option, up to 100 characters per line.' });
          }
          content.contactDetails[key] = [...new Set(options)].join('\n');
          continue;
        } else if (!cleaned && key !== 'officeAddress') {
          return res.status(400).json({ error: 'Complete the Contact Us labels and form text.' });
        }
        content.contactDetails[key] = cleaned;
      }
    }
  }
  return savePageContent(name, content, res, next);
});

async function savePageContent(name, content, res, next) {
  const destination = contentPath(name);
  const temporary = `${destination}.${crypto.randomUUID()}.tmp`;
  try {
    if (pages) {
      await pages.updateOne({ _id: name }, { $set: { content } }, { upsert: true });
      return res.json(content);
    }
    if (onVercel) return res.status(503).json({ error: 'MongoDB is unavailable.' });
    await writeFile(temporary, JSON.stringify(content), { flag: 'wx' });
    await rename(temporary, destination);
    res.json(content);
  } catch (error) {
    await rm(temporary, { force: true }).catch(() => {});
    next(error);
  }
}

const resendVariables = ['RESEND_API_KEY', 'RESEND_FROM_EMAIL', 'RESEND_TO_EMAIL'];
const missingResendVariables = () => resendVariables.filter((key) => !process.env[key]?.trim());

app.get('/api/admin/inquiries', requireAdmin, async (req, res, next) => {
  try {
    if (onVercel) {
      if (!submissions) return res.status(503).json({ error: 'MongoDB is unavailable.' });
      const inquiries = await submissions.find({ type: 'contact' }, { projection: { _id: 0 } })
        .sort({ receivedAt: -1 }).toArray();
      return res.json({ inquiries, missingEmailSettings: missingResendVariables() });
    }
    const contents = await readFile(inquiriesPath, 'utf8').catch((error) => {
      if (error.code === 'ENOENT') return '';
      throw error;
    });
    const inquiries = contents.split('\n').filter((line) => line.trim()).map((line) => JSON.parse(line))
      .filter(({ type }) => type === 'contact').reverse();
    if (submissions) {
      const atlasInquiries = await submissions.find({ type: 'contact' }, { projection: { _id: 0 } }).toArray();
      inquiries.push(...atlasInquiries);
      inquiries.sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
    }
    res.json({ inquiries, missingEmailSettings: missingResendVariables() });
  } catch (error) {
    next(error);
  }
});
async function notifyRentalTeam({ id, fleetPhoto }) {
  const { RESEND_API_KEY, RESEND_FROM_EMAIL, RESEND_TO_EMAIL } = process.env;
  const missing = missingResendVariables();
  if (missing.length) {
    if (onVercel) console.warn('Enquiry email skipped. Missing settings:', missing.join(', '));
    return;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY.trim()}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `generator-enquiry/${id}`,
    },
    signal: AbortSignal.timeout(5000),
    body: JSON.stringify({
      from: RESEND_FROM_EMAIL.trim(),
      to: [RESEND_TO_EMAIL.trim()],
      subject: 'New generator enquiry',
      text: [
        'A new enquiry is available in the Eco Genset Solution admin panel: https://admin.ecogensetsolution.com/',
        ...(fleetPhoto ? [`Selected generator photo: https://ecogensetsolution.com/images/generators/generator-${String(fleetPhoto).padStart(2, '0')}.jpg`] : []),
      ].join('\n\n'),
    }),
  });
  if (!response.ok) throw new Error(`Resend HTTP ${response.status}`);
}

app.post('/api/contact', async (req, res, next) => {
  const { firstName, lastName, email, phone = '', enquiryType, message, consent, enquiryWebsiteCheck, fleetPhoto } = req.body ?? {};
  if (enquiryWebsiteCheck) return res.status(400).json({ error: 'Invalid submission.' });
  if (fleetPhoto !== undefined && (!Number.isInteger(fleetPhoto) || fleetPhoto < 1 || fleetPhoto > 47)) {
    return res.status(400).json({ error: 'The selected generator photo is unavailable.' });
  }
  const fields = [[firstName, 100], [lastName, 100], [email, 254], [message, 5000]];
  if (fields.some(([value, limit]) => typeof value !== 'string' || !value.trim() || value.length > limit)
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || consent !== true) {
    return res.status(400).json({ error: 'Please complete all required fields with a valid email address.' });
  }
  const inquiry = { id: crypto.randomUUID(), type: 'contact', firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), enquiryType: typeof enquiryType === 'string' ? enquiryType.trim().slice(0, 100) || 'General enquiry' : 'General enquiry', message: message.trim(), receivedAt: new Date().toISOString() };
  if (typeof phone !== 'string' || phone.length > 30) return res.status(400).json({ error: 'Enter a valid phone number.' });
  const contactPhone = phone.trim();
  if (contactPhone) {
    const digits = contactPhone.replace(/\D/g, '');
    if (!/^\+?[\d(). -]+$/.test(contactPhone) || digits.length < 7 || digits.length > 15) {
      return res.status(400).json({ error: 'Enter a valid phone number.' });
    }
    inquiry.phone = contactPhone;
  }
  if (fleetPhoto !== undefined) inquiry.fleetPhoto = fleetPhoto;
  try {
    await saveSubmission(inquiry);
  } catch (error) {
    return next(error);
  }
  try {
    await notifyRentalTeam(inquiry);
  } catch (error) {
    console.error('Enquiry saved but email delivery failed.', error.message);
  }
  res.status(201).json({ message: 'Thanks — your enquiry has been received.' });
});

app.post('/api/careers', (req, res, next) => {
  if (onVercel) return res.status(503).json({ error: 'The careers form requires a server with upload storage.' });
  next();
}, upload.single('cv'), async (req, res, next) => {
  const { firstName, lastName, email, department, message } = req.body ?? {};
  if (!firstName?.trim() || !lastName?.trim() || !/^\S+@\S+\.\S+$/.test(email ?? '')) return res.status(400).json({ error: 'Please add your name and a valid email address.' });
  const application = { id: crypto.randomUUID(), type: 'career', firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), department: department || '', message: message || '', cv: req.file?.filename || null, receivedAt: new Date().toISOString() };
  try {
    await saveSubmission(application);
  } catch (error) {
    if (req.file) await rm(req.file.path, { force: true }).catch(() => {});
    return next(error);
  }
  res.status(201).json({ message: 'Thanks — your application has been received.' });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'CV must be 10 MB or smaller.' : err.message });
  if (err.message === 'CV must be a PDF or Word document.') return res.status(400).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

if (!onVercel) app.listen(port, () => console.log(`Exergy3 API listening on http://localhost:${port}`));

export default app;
