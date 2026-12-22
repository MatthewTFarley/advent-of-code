import { integers } from "#helpers";

type Lookup = Record<number, number>;

export function partOne(input: string) {
  return getProductsComboSizeTwo(integers(input));
}

export function partTwo(input: string) {
  return getProductsComboSizeThree(integers(input));
}

function buildLookupComboSizeTwo(nums: number[]) {
  return nums.reduce<Lookup>(
    (acc, num) => ({
      ...acc,
      [num]: 2020 - num,
    }),
    {},
  );
}

function buildLookupComboSizeThree(nums: number[]) {
  return nums.reduce<Record<number, Lookup>>(
    (acc, num) => ({
      ...acc,
      [num]: nums.reduce<Lookup>(
        (acc2, num2) => ({
          ...acc2,
          [num2]: 2020 - num - num2,
        }),
        {},
      ),
    }),
    {},
  );
}

function getProductsComboSizeTwo(nums: number[]) {
  const lookup = buildLookupComboSizeTwo(nums);
  const addend1 = nums.find((num) => lookup[2020 - num]) ?? NaN;
  const addend2 = lookup[addend1];
  return addend1 * addend2;
}

function getProductsComboSizeThree(nums: number[]) {
  let addend1 = NaN;
  let addend2 = NaN;
  let addend3 = NaN;
  const lookup = buildLookupComboSizeThree(nums);

  nums.forEach((num) =>
    nums.forEach((num2) => {
      if (lookup[num] && lookup[num][2020 - num - num2]) {
        if (num * num2 * (2020 - num - num2) > 0) {
          addend1 = num;
          addend2 = num2;
          addend3 = 2020 - num - num2;
        }
      }
    }),
  );

  return addend1 * addend2 * addend3;
}
