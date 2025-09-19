/**
 * Determines if an object has a certain dot-notated key.
 *
 * This traverses the object using dot notation to determine if the object has
 * a certain key. Using dot notation, you can check nested objects and arrays.
 */
export function objectHas(
  item: Record<string, unknown> | unknown[],
  key: string,
) {
  if (item === null || item === undefined) {
    return false;
  }

  let currentKey: string;
  let restKey: string;

  if (key.includes('.')) {
    const keyParts = key.split('.');
    currentKey = keyParts[0] as string;
    restKey = keyParts.slice(1).join('.');
  } else {
    currentKey = key;
    restKey = '';
  }

  if (Array.isArray(item)) {
    if (
      /^\d+$/.exec(currentKey)
      && parseInt(currentKey) >= 0
      && parseInt(currentKey) < item.length
    ) {
      if (
        typeof item[parseInt(currentKey)] === 'string'
        || typeof item[parseInt(currentKey)] === 'number'
        || typeof item[parseInt(currentKey)] === 'boolean'
        || item[parseInt(currentKey)] === null
      ) {
        return true;
      }

      return objectHas(item[parseInt(currentKey)] as unknown[], restKey);
    }

    return false;
  }

  if (typeof item !== 'object') {
    return false;
  }

  if (Object.keys(item).includes(currentKey)) {
    if (restKey !== '') {
      return objectHas(item[currentKey] as Record<string, unknown>, restKey);
    }

    return true;
  }

  return false;
}

/**
 * Gets the nested value of an object using a dot-notated key.
 */
export function objectGet(
  item: Record<string, unknown> | unknown[],
  key: string,
) {
  if (item === null || item === undefined) {
    return false;
  }

  let currentKey: string;
  let restKey: string;

  if (key.includes('.')) {
    const keyParts = key.split('.');
    currentKey = keyParts[0] as string;
    restKey = keyParts.slice(1).join('.');
  } else {
    currentKey = key;
    restKey = '';
  }

  if (Array.isArray(item)) {
    if (
      /^\d+$/.exec(currentKey)
      && parseInt(currentKey) >= 0
      && parseInt(currentKey) < item.length
    ) {
      if (
        typeof item[parseInt(currentKey)] === 'string'
        || typeof item[parseInt(currentKey)] === 'number'
      ) {
        return item[parseInt(currentKey)];
      }

      return objectGet(item[parseInt(currentKey)] as unknown[], restKey);
    }

    return undefined;
  }

  if (typeof item !== 'object') {
    return undefined;
  }

  if (Object.keys(item).includes(currentKey)) {
    if (restKey !== '') {
      return objectGet(item[currentKey] as Record<string, unknown>, restKey);
    }

    return item[currentKey];
  }

  return undefined;
}

/**
 * Sets the nested value of an object using a dot-notated key.
 */
export function objectSet(
  item: Record<string, unknown> | unknown[],
  key: string,
  value: any,
) {
  if (item === null || item === undefined) {
    return;
  }

  let currentKey: string;
  let restKey: string;

  if (key.includes('.')) {
    const keyParts = key.split('.');
    currentKey = keyParts[0] as string;
    restKey = keyParts.slice(1).join('.');
  } else {
    currentKey = key;
    restKey = '';
  }

  if (Array.isArray(item)) {
    if (
      /^\d+$/.exec(currentKey)
      && parseInt(currentKey) >= 0
      && parseInt(currentKey) <= item.length
    ) {
      if (typeof item[parseInt(currentKey)] === 'object') {
        objectSet(item[parseInt(currentKey)] as unknown[], restKey, value);
        return;
      }

      if (
        Array.isArray(value)
        || value === undefined
        || value === null
        || typeof value === 'boolean'
      ) {
        return;
      }

      item[parseInt(currentKey)] = value;
    }

    return;
  }

  if (typeof item !== 'object') {
    return;
  }

  if (restKey !== '') {
    if (!Object.keys(item).includes(currentKey)) {
      item[currentKey] = {};
    }

    objectSet(item[currentKey] as Record<string, unknown>, restKey, value);
    return;
  }

  item[currentKey] = value;
}

/**
 * Deletes a nested value of an object using a dot-notated key.
 *
 * If `keepArrayKeys` is set to true, any arrays affected by this will be
 * converted to objects in order to keep the same array keys. By default this is
 * set to `false`, so the array will be spliced to remove any affected keys and
 * maintain the array structure.
 */
export function objectDelete(
  item: Record<string, unknown> | unknown[],
  key: string,
  keepArrayKeys = false,
) {
  if (item === null || item === undefined) {
    return false;
  }

  let currentKey: string;
  let restKey: string;

  if (key.includes('.')) {
    const keyParts = key.split('.');
    currentKey = keyParts[0] as string;
    restKey = keyParts.slice(1).join('.');
  } else {
    currentKey = key;
    restKey = '';
  }

  if (Array.isArray(item)) {
    if (
      !keepArrayKeys
      && /^\d+$/.exec(currentKey)
      && parseInt(currentKey) >= 0
      && parseInt(currentKey) < item.length
    ) {
      if (typeof item[parseInt(currentKey)] === 'object' && restKey !== '') {
        return objectDelete(
          item[parseInt(currentKey)] as unknown[],
          restKey,
          keepArrayKeys,
        );
      }

      if (restKey !== '') {
        return;
      }

      item.splice(parseInt(currentKey), 1);
      return;
    }

    return;
  }

  if (typeof item !== 'object') {
    return;
  }

  if (Object.keys(item).includes(currentKey)) {
    if (restKey !== '') {
      if (Array.isArray(item[currentKey]) && keepArrayKeys) {
        item[currentKey] = Object.assign({}, item[currentKey]);
      }

      objectDelete(
        item[currentKey] as Record<string, unknown>,
        restKey,
        keepArrayKeys,
      );
      return;
    }

    // eslint-disable-next-line
    delete item[currentKey];
  }
}

/**
 * Restricts the object to only the specified keys.
 *
 * This method allows you to also specify keys in dot-notation, restricting
 * inner objects to only the specified keys.
 *
 * Please note that this method forces inner arrays to be converted to objects.
 */
export function objectOnly(
  item: Record<string, unknown> | unknown[],
  keys: string | string[],
) {
  const result: Record<string, unknown> = {};

  if (typeof keys === 'string') {
    keys = [keys];
  }

  keys.forEach((key) => {
    const value = objectGet(item, key);

    if (value !== undefined && value !== null) {
      objectSet(result, key, value);
    }
  });

  return result;
}

/**
 * Restricts the object to everything except the specified keys.
 *
 * This method allows you to also specify keys in dot-notation, restricting
 * inner objects to everything except the specified keys.
 *
 * Please note that this method forces inner arrays to be converted to objects.
 */
export function objectExcept(
  item: Record<string, unknown> | unknown[],
  keys: string | string[],
) {
  const result = { ...item };

  if (typeof keys === 'string') {
    keys = [keys];
  }

  keys.forEach((key) => {
    objectDelete(result, key, true);
  });

  return result;
}

/**
 * Traverses an object and returns a new object with any keys with null values
 * removed.
 *
 * This method will treat an empty object (that has had all keys removed) as
 * `null` for the purpose of null checking.
 *
 * Please note that this method forces inner arrays to be converted to objects.
 */
export function objectFilterNull(
  item: Record<string, unknown> | unknown[],
  deep = false,
) {
  if (item === null || item === undefined) {
    return null;
  }

  if (Array.isArray(item)) {
    return item;
  }

  if (typeof item !== 'object') {
    return item;
  }

  const result: Record<string, unknown> = {};

  Object.keys(item).forEach((key) => {
    const value = deep
      ? objectFilterNull(item[key] as Record<string, unknown>, deep)
      : item[key];

    if (value !== null) {
      result[key] = value;
    }
  });

  if (Object.keys(result).length === 0) {
    return null;
  }

  return result;
}

/**
 * Safely compares two variables.
 */
export function compareDeep(a: unknown, b: unknown): boolean {
  if (
    (a === undefined && b !== undefined)
    || (b === undefined && a !== undefined)
    || (a === null && b !== null)
    || (b === null && a !== null)
  ) {
    return false;
  }

  if (typeof a !== typeof b) {
    return false;
  }

  if (
    (typeof a === 'object' || Array.isArray(a))
    && (typeof b === 'object' || Array.isArray(b))
  ) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  return a === b;
}
