import type { ProcedureImage } from '../types';
import images from './acharya_images.json';

const imagesByName: Readonly<Record<string, ProcedureImage>> = images;

export function getAcharyaImage(name: string): ProcedureImage | undefined {
  return imagesByName[name];
}
