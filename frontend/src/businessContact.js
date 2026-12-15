export const rentalNumbers = ['+91 99889 99019', '+91 99889 99021'];

export function fleetPhotoPath(number) {
  return `/images/generators/generator-${String(number).padStart(2, '0')}.jpg`;
}
