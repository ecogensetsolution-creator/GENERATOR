export const rentalNumbers = ['+91 99889 99019', '+91 99889 99021'];

const featuredFleetPhotos = [26, 44, 34, 5, 23, 21];
export const fleetPhotos = [
  ...featuredFleetPhotos,
  ...Array.from({ length: 47 }, (_, index) => index + 1).filter((number) => !featuredFleetPhotos.includes(number)),
];
export const defaultServicesHeroPhoto = 44;

export function fleetPhotoPath(number) {
  return `/images/generators/generator-${String(number).padStart(2, '0')}.jpg`;
}
