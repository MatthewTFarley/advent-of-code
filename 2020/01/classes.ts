// A class-based take on the same puzzle: aoc run 2020/1 --file classes.ts
import { integers } from "#helpers";

type Lookup = Record<number, number>;

export function partOne(input: string) {
  return new ReportRepairComboSizeTwo(integers(input)).product;
}

export function partTwo(input: string) {
  return new ReportRepairComboSizeThree(integers(input)).product;
}

abstract class ReportRepairBase<T> {
  numbers: number[];
  lookup?: T;
  _product?: number;

  constructor(numbers: number[]) {
    this.numbers = numbers;
  }

  abstract buildLookup(): T;

  prepare(): T {
    return (this.lookup ??= this.buildLookup());
  }
}

class ReportRepairComboSizeTwo extends ReportRepairBase<Lookup> {
  buildLookup() {
    return this.numbers.reduce<Lookup>(
      (acc, num) => ({
        ...acc,
        [num]: 2020 - num,
      }),
      {},
    );
  }

  get product() {
    this._product =
      this._product ||
      (() => {
        const lookup = this.prepare();

        const addend1 = this.numbers.find((num) => lookup[2020 - num]) ?? NaN;
        const addend2 = lookup[addend1];
        return addend1 * addend2;
      })();

    return this._product;
  }
}

class ReportRepairComboSizeThree extends ReportRepairBase<
  Record<number, Lookup>
> {
  buildLookup() {
    return this.numbers.reduce<Record<number, Lookup>>(
      (acc, num) => ({
        ...acc,
        [num]: this.numbers.reduce<Lookup>(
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

  get product() {
    this._product =
      this._product ||
      (() => {
        const lookup = this.prepare();

        let addend1 = NaN;
        let addend2 = NaN;
        let addend3 = NaN;

        this.numbers.forEach((num) =>
          this.numbers.forEach((num2) => {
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
      })();

    return this._product;
  }
}
