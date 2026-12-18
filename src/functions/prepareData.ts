import type { UserLink, UserOptions, UserUpdatePayload } from '@/src/types/user';

interface PrepareDataInput {
  name: string;
  description: string;
  links: UserLink[];
  options?: Partial<UserOptions> | Partial<UserOptions>[];
}

export function prepareData(
  data: PrepareDataInput,
  image: string,
  background: string
): UserUpdatePayload {
  const objectData: UserUpdatePayload = {};

  if (image.length !== 0) {
    objectData.image = image;
  }
  if (background.length !== 0) {
    objectData.background = background;
  }
  if (data.name.length !== 0) {
    objectData.name = data.name;
  }
  if (data.description.length !== 0) {
    objectData.description = data.description;
  }
  if (data.links.length !== 0) {
    objectData.links = data.links;
  }
  if (
    data.options &&
    (Array.isArray(data.options) ? data.options.length !== 0 : Object.keys(data.options).length !== 0)
  ) {
    objectData.options = data.options;
  }

  return objectData;
}
