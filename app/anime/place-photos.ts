import cityPhotos from "./city-photos.json";
import rawPhotos from "./place-photos.json";

export type PlacePhoto = {
  url: string;
  file: string;
  credit?: string;
  license?: string;
  zh: string;
  ja: string;
  en: string;
};

export const placePhotosById: Record<string, PlacePhoto[]> =
  { ...rawPhotos, ...cityPhotos };

export function getPlacePhotos(placeId: string): PlacePhoto[] {
  return placePhotosById[placeId] ?? [];
}

export function getCommonsFileUrl(file: string): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;
}
