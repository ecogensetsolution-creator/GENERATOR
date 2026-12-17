import { useEffect, useState } from 'react';
import { pages } from '../pageContent.js';
import AdminBlog from './AdminBlog.jsx';
import { contactFields, defaultContactDetails } from '../contactContent.js';
import { layoutContent, layoutFields, logoImageTypes, logoMaxBytes } from '../siteLayout.js';
import { homeSectionContent, homeSections } from '../homeContent.js';
import { aboutLinks, aboutSections } from '../aboutContent.js';
import { defaultServicesHeroPhoto, fleetPhotoPath, fleetPhotos } from '../businessContact.js';

const fields = [['heading', 'Heading', 100], ['subtitle', 'Subtitle', 120], ['body', 'Page text', 5000]];

const maxSections = 12;

export default function AdminPages({ name, api, sessionError, onPageSelect, onHeaderPublished }) {
  const isLayout = Object.hasOwn(layoutFields, name);
  const [draft, setDraft] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [readingLogo, setReadingLogo] = useState(false);
  const activePhotos = draft?.galleryPhotos ?? fleetPhotos;
  const heroPhoto = draft?.heroPhoto ?? defaultServicesHeroPhoto;

  function togglePhoto(number, visible) {
    const next = new Set(activePhotos);
    if (visible) next.add(number);
    else next.delete(number);
    setDraft({ ...draft, galleryPhotos: fleetPhotos.filter((photo) => next.has(photo)) });
  }

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${api}/api/pages/${name}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Could not load this page.');
        return response.json();
      })
      .then((content) => {
        if (!controller.signal.aborted) setDraft(isLayout
          ? { layout: layoutContent(name, content?.layout) }
          : { sections: [], ...pages[name], ...content });
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [api, name, isLayout]);

  function updateSection(index, key, value) {
    setDraft((current) => ({
      ...current,
      sections: current.sections.map((section, position) => position === index ? { ...section, [key]: value } : section),
    }));
  }

  function selectLogo(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    setStatus('');
    if (!logoImageTypes.includes(file.type) || !file.size || file.size > logoMaxBytes) {
      setError('Choose a PNG, JPG or WebP logo up to 256 KB.');
      return;
    }

    setError('');
    setReadingLogo(true);
    const reader = new FileReader();
    reader.onload = () => setDraft((current) => ({
      layout: { ...current.layout, logoImage: reader.result },
    }));
    reader.onerror = () => setError('Could not read the logo file. Select it again.');
    reader.onloadend = () => setReadingLogo(false);
    reader.readAsDataURL(file);
  }

  async function save(event) {
    event.preventDefault();
    if (readingLogo) return;
    setSaving(true);
    setStatus('');
    setError('');
    try {
      const response = await fetch(`${api}/api/admin/pages/${name}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || 'Could not save this page.');
      }
      const saved = await response.json();
      setDraft(isLayout ? saved : { sections: [], ...saved });
      setStatus(isLayout ? 'Settings published.' : 'Page published.');
      if (name === 'header') onHeaderPublished(saved.layout);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  const publicOrigin = window.location.hostname === 'admin.ecogensetsolution.com' ? 'https://ecogensetsolution.com' : '';

  if (isLayout) return <section className="admin-inquiries">
    <div className="admin-heading"><h1>{name === 'header' ? 'Header' : 'Footer'}</h1><a className="admin-secondary" href={publicOrigin + '/'} target="_blank" rel="noreferrer">View site</a></div>
    <form className="admin-editor" onSubmit={save}>
      {draft && <fieldset className="admin-page-sections" disabled={saving || readingLogo}>
        <legend>{name === 'header' ? 'Header logo' : 'Footer logo'}</legend>
        <img className="admin-logo-preview" src={draft.layout.logoImage || draft.layout.logo} alt="Logo preview" />
        <label className="admin-field">Upload a logo
          <input type="file" accept={logoImageTypes.join(',')} onChange={selectLogo} />
        </label>
        <small>PNG, JPG or WebP up to 256 KB.</small>
        {draft.layout.logoImage && <button className="admin-secondary" type="button"
          onClick={() => setDraft((current) => ({ layout: { ...current.layout, logoImage: '' } }))}>Use logo URL instead</button>}
      </fieldset>}
      {draft && Object.entries(layoutFields[name]).map(([key, [label]]) => (
        <label className="admin-field" key={key}>{key === 'logo' && draft.layout.logoImage ? 'Fallback logo image URL' : label}
          <input required type={key === 'phone' ? 'tel' : 'text'} maxLength={key === 'logo' || key === 'creditUrl' ? 500 : 160}
            value={draft.layout[key]} disabled={saving}
            onChange={(event) => setDraft({ layout: { ...draft.layout, [key]: event.target.value } })} />
        </label>
      ))}
      {(error || sessionError) && <p className="admin-error" role="alert">{error || sessionError}</p>}
      {status && <p role="status">{status}</p>}
      <button className="admin-primary" disabled={!draft || saving || readingLogo}>{saving ? 'Publishing…' : 'Publish changes'}</button>
    </form>
  </section>;

  return <section className="admin-inquiries">
    <div className="admin-heading">
      <h1>{pages[name].label}</h1>
      <div className="admin-heading-links">
        {name === 'blog' && <a className="admin-secondary" href="#admin-published-posts">Manage posts</a>}
        <a className="admin-secondary" href={publicOrigin + pages[name].url} target="_blank" rel="noreferrer">View page</a>
      </div>
    </div>
    {name === 'contact' && <button type="button" className="admin-secondary" onClick={() => onPageSelect('quote')}>Edit Generator Quote</button>}
    <form className="admin-editor" onSubmit={save}>
      {draft && fields.map(([key, label, limit]) => {
        const Field = key === 'body' ? 'textarea' : 'input';
        return <div className="admin-field" key={key}>
          <label htmlFor={`edit-${key}`}>{name === 'home' ? (key === 'body' ? 'Power introduction text' : `Hero ${label.toLowerCase()}`) : label}</label>
          <Field id={`edit-${key}`} required maxLength={limit} value={draft[key]} disabled={saving} onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} />
        </div>;
      })}
      {draft && name === 'contact' && <fieldset className="admin-page-sections" disabled={saving}>
        <legend>Business details and enquiry form</legend>
        <div className="admin-field">
        <label htmlFor="edit-business-email">Public business email</label>
        <input id="edit-business-email" type="email" maxLength={254} value={draft.businessEmail ?? ''}
          disabled={saving} onChange={(event) => setDraft({ ...draft, businessEmail: event.target.value })} />
        </div>
        {Object.entries(contactFields).map(([key, [label]]) => {
          const Field = key === 'enquiryOptions' || key === 'officeAddress' || key === 'consentLabel' ? 'textarea' : 'input';
          const isPhone = key.startsWith('phone');
          const isEmail = key === 'emailGmail' || key === 'emailYahoo';
          return <label className="admin-field" key={key}>{label}
            <Field type={isPhone ? 'tel' : isEmail ? 'email' : undefined} maxLength={isPhone ? 30 : isEmail ? 254 : 1000}
              value={draft.contactDetails?.[key] ?? defaultContactDetails[key]}
              onChange={(event) => setDraft({ ...draft, contactDetails: { ...draft.contactDetails, [key]: event.target.value } })} />
          </label>;
        })}
      </fieldset>}
      {draft && (name === 'home' || name === 'about') && Object.entries(name === 'home' ? homeSections : aboutSections).map(([sectionId, [title, defaults]]) => {
        const settingsKey = name === 'home' ? 'homeSections' : 'aboutSections';
        const values = name === 'home'
          ? homeSectionContent(sectionId, draft[settingsKey])
          : { ...defaults, ...draft[settingsKey]?.[sectionId] };
        return <details className="admin-page-sections admin-home-section" key={sectionId}>
          <summary>{title}</summary>
          <div className="admin-page-section">
            {Object.entries(defaults).map(([field, defaultValue]) => {
              const isPhoto = typeof defaultValue === 'number';
              const Field = field.startsWith('description') || field === 'note' || String(defaultValue).includes('\n') ? 'textarea' : 'input';
              const label = field.replace(/([a-z])([A-Z0-9])/g, '$1 $2');
              const update = (value) => setDraft((current) => ({
                ...current,
                [settingsKey]: {
                  ...current[settingsKey],
                  [sectionId]: { ...current[settingsKey]?.[sectionId], [field]: value },
                },
              }));
              return <label className="admin-field" key={field}>
                {label.charAt(0).toUpperCase() + label.slice(1)}
                {isPhoto ? <>
                  <select value={values[field]} disabled={saving} onChange={(event) => update(Number(event.target.value))}>
                    {fleetPhotos.map((number) => <option key={number} value={number}>Photo {number}</option>)}
                  </select>
                  <img className="admin-gallery-banner" src={fleetPhotoPath(values[field])} alt="Selected photo preview" loading="lazy" />
                </> : name === 'about' && field === 'buttonLink' ? (
                  <select value={values[field]} disabled={saving} onChange={(event) => update(event.target.value)}>
                    {Object.entries(aboutLinks).map(([path, title]) => <option key={path} value={path}>{title}</option>)}
                  </select>
                ) : <Field required maxLength={1000} value={values[field]} disabled={saving} onChange={(event) => update(event.target.value)} />}
              </label>;
            })}
          </div>
        </details>;
      })}
      {draft && name === 'services' && <fieldset className="admin-page-sections" disabled={saving}>
        <legend>Services images</legend>
        <label className="admin-field">Banner image
          <select value={heroPhoto} onChange={(event) => setDraft({ ...draft, heroPhoto: Number(event.target.value) })}>
            {fleetPhotos.map((number) => <option key={number} value={number}>Photo {number}</option>)}
          </select>
        </label>
        <img className="admin-gallery-banner" src={fleetPhotoPath(heroPhoto)} alt={`Services banner preview, photo ${heroPhoto}`} />
        <p>Gallery photos ({activePhotos.length} selected)</p>
        <div className="admin-gallery-options">
          {fleetPhotos.map((number) => <label key={number}>
            <img src={fleetPhotoPath(number)} alt="" loading="lazy" />
            <span><input type="checkbox" checked={activePhotos.includes(number)}
              onChange={(event) => togglePhoto(number, event.target.checked)} /> Photo {number}</span>
          </label>)}
        </div>
      </fieldset>}
      {draft && <fieldset className="admin-page-sections" disabled={saving}>
        <legend>Additional page sections</legend>
        {draft.sections.map((section, index) => <div key={index} className="admin-page-section">
          <label className="admin-field">Section heading
            <input required maxLength={120} value={section.heading} onChange={(event) => updateSection(index, 'heading', event.target.value)} />
          </label>
          <label className="admin-field">Section text
            <textarea required maxLength={5000} value={section.body} onChange={(event) => updateSection(index, 'body', event.target.value)} />
          </label>
          <button type="button" className="admin-secondary" onClick={() => setDraft({ ...draft, sections: draft.sections.filter((_, i) => i !== index) })}>Remove section</button>
        </div>)}
        <button type="button" className="admin-secondary" disabled={draft.sections.length >= maxSections}
          onClick={() => setDraft({ ...draft, sections: [...draft.sections, { heading: '', body: '' }] })}>Add section</button>
      </fieldset>}
      {(error || sessionError) && <p className="admin-error" role="alert">{error || sessionError}</p>}
      {status && <p role="status">{status}</p>}
      <button className="admin-primary" disabled={!draft || saving}>{saving ? 'Publishing…' : 'Publish changes'}</button>
    </form>
    {name === 'blog' && <AdminBlog api={api} />}
  </section>;
}
