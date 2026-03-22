export interface Polyfill {
  id: string;
  name: string;
  category: string;
  icon: string;
  standard: string;
  tags: string[];
  description: string;
  code: string;
  testCode: string;
}

export const polyfillCategories = [
  { id: 'array', label: 'Array Methods', icon: 'data_array' },
  { id: 'promise', label: 'Promise Methods', icon: 'account_tree' },
  { id: 'object', label: 'Object Methods', icon: 'layers' },
  { id: 'function', label: 'Function Methods', icon: 'link' },
  { id: 'string', label: 'String Methods', icon: 'text_fields' },
  { id: 'number', label: 'Number / Math', icon: 'calculate' },
  { id: 'misc', label: 'JS Patterns', icon: 'widgets' },
  { id: 'async', label: 'Async Patterns', icon: 'sync_alt' },
  { id: 'ds', label: 'Data Structures', icon: 'schema' },
  { id: 'react', label: 'React Internals', icon: 'web' },
] as const;

export const polyfills: Polyfill[] = [
  // ── Array Methods ──
  {
    id: 'array-map',
    name: 'Array.prototype.map',
    category: 'array',
    icon: 'data_array',
    standard: 'ES5',
    tags: ['Functional', 'Array'],
    description: 'Creates a new array populated with the results of calling a provided function on every element.',
    code: `Array.prototype.myMap = function(callback, thisArg) {
  if (typeof callback !== 'function') {
    throw new TypeError(callback + ' is not a function');
  }
  const result = [];
  for (let i = 0; i < this.length; i++) {
    if (i in this) {
      result[i] = callback.call(thisArg, this[i], i, this);
    }
  }
  return result;
};`,
    testCode: `const nums = [1, 2, 3, 4, 5];
const doubled = nums.myMap(x => x * 2);
console.log(doubled); // [2, 4, 6, 8, 10]

const words = ['hello', 'world'];
const upper = words.myMap(w => w.toUpperCase());
console.log(upper); // ['HELLO', 'WORLD']`,
  },
  {
    id: 'array-filter',
    name: 'Array.prototype.filter',
    category: 'array',
    icon: 'data_array',
    standard: 'ES5',
    tags: ['Functional', 'Array'],
    description: 'Creates a shallow copy of a portion of an array, filtered down to elements that pass the test.',
    code: `Array.prototype.myFilter = function(callback, thisArg) {
  if (typeof callback !== 'function') {
    throw new TypeError(callback + ' is not a function');
  }
  const result = [];
  for (let i = 0; i < this.length; i++) {
    if (i in this && callback.call(thisArg, this[i], i, this)) {
      result.push(this[i]);
    }
  }
  return result;
};`,
    testCode: `const nums = [1, 2, 3, 4, 5, 6];
const evens = nums.myFilter(x => x % 2 === 0);
console.log(evens); // [2, 4, 6]`,
  },
  {
    id: 'array-reduce',
    name: 'Array.prototype.reduce',
    category: 'array',
    icon: 'rebase_edit',
    standard: 'ES5',
    tags: ['Functional', 'Array'],
    description: 'Executes a reducer function on each element, resulting in a single output value.',
    code: `Array.prototype.myReduce = function(callback, initialValue) {
  if (typeof callback !== 'function') {
    throw new TypeError(callback + ' is not a function');
  }
  let accumulator = initialValue;
  let startIndex = 0;

  if (initialValue === undefined) {
    if (this.length === 0) {
      throw new TypeError('Reduce of empty array with no initial value');
    }
    accumulator = this[0];
    startIndex = 1;
  }

  for (let i = startIndex; i < this.length; i++) {
    if (i in this) {
      accumulator = callback(accumulator, this[i], i, this);
    }
  }
  return accumulator;
};`,
    testCode: `const nums = [1, 2, 3, 4];
const sum = nums.myReduce((acc, val) => acc + val, 0);
console.log(sum); // 10

const max = nums.myReduce((a, b) => a > b ? a : b);
console.log(max); // 4`,
  },
  {
    id: 'array-foreach',
    name: 'Array.prototype.forEach',
    category: 'array',
    icon: 'data_array',
    standard: 'ES5',
    tags: ['Iteration', 'Array'],
    description: 'Executes a provided function once for each array element.',
    code: `Array.prototype.myForEach = function(callback, thisArg) {
  if (typeof callback !== 'function') {
    throw new TypeError(callback + ' is not a function');
  }
  for (let i = 0; i < this.length; i++) {
    if (i in this) {
      callback.call(thisArg, this[i], i, this);
    }
  }
};`,
    testCode: `const arr = ['a', 'b', 'c'];
const result = [];
arr.myForEach((item, idx) => {
  result.push(idx + ':' + item);
});
console.log(result); // ['0:a', '1:b', '2:c']`,
  },
  {
    id: 'array-find',
    name: 'Array.prototype.find',
    category: 'array',
    icon: 'data_array',
    standard: 'ES6',
    tags: ['Search', 'Array'],
    description: 'Returns the first element that satisfies the provided testing function.',
    code: `Array.prototype.myFind = function(callback, thisArg) {
  if (typeof callback !== 'function') {
    throw new TypeError(callback + ' is not a function');
  }
  for (let i = 0; i < this.length; i++) {
    if (i in this && callback.call(thisArg, this[i], i, this)) {
      return this[i];
    }
  }
  return undefined;
};`,
    testCode: `const users = [
  { name: 'Alice', age: 25 },
  { name: 'Bob', age: 30 },
  { name: 'Charlie', age: 35 }
];
const found = users.myFind(u => u.age > 28);
console.log(found); // { name: 'Bob', age: 30 }`,
  },
  {
    id: 'array-some',
    name: 'Array.prototype.some',
    category: 'array',
    icon: 'data_array',
    standard: 'ES5',
    tags: ['Test', 'Array'],
    description: 'Tests whether at least one element passes the test implemented by the provided function.',
    code: `Array.prototype.mySome = function(callback, thisArg) {
  if (typeof callback !== 'function') {
    throw new TypeError(callback + ' is not a function');
  }
  for (let i = 0; i < this.length; i++) {
    if (i in this && callback.call(thisArg, this[i], i, this)) {
      return true;
    }
  }
  return false;
};`,
    testCode: `const nums = [1, 3, 5, 7, 8];
console.log(nums.mySome(x => x % 2 === 0)); // true
console.log(nums.mySome(x => x > 10));       // false`,
  },
  {
    id: 'array-every',
    name: 'Array.prototype.every',
    category: 'array',
    icon: 'data_array',
    standard: 'ES5',
    tags: ['Test', 'Array'],
    description: 'Tests whether all elements pass the test implemented by the provided function.',
    code: `Array.prototype.myEvery = function(callback, thisArg) {
  if (typeof callback !== 'function') {
    throw new TypeError(callback + ' is not a function');
  }
  for (let i = 0; i < this.length; i++) {
    if (i in this && !callback.call(thisArg, this[i], i, this)) {
      return false;
    }
  }
  return true;
};`,
    testCode: `const nums = [2, 4, 6, 8];
console.log(nums.myEvery(x => x % 2 === 0)); // true
console.log(nums.myEvery(x => x < 5));        // false`,
  },
  {
    id: 'array-flat',
    name: 'Array.prototype.flat',
    category: 'array',
    icon: 'data_array',
    standard: 'ES2019',
    tags: ['Transform', 'Array'],
    description: 'Creates a new array with all sub-array elements concatenated into it recursively up to the specified depth.',
    code: `Array.prototype.myFlat = function(depth = 1) {
  const result = [];
  const flatten = (arr, d) => {
    for (let i = 0; i < arr.length; i++) {
      if (i in arr) {
        if (Array.isArray(arr[i]) && d > 0) {
          flatten(arr[i], d - 1);
        } else {
          result.push(arr[i]);
        }
      }
    }
  };
  flatten(this, depth);
  return result;
};`,
    testCode: `const nested = [1, [2, 3], [4, [5, 6]]];
console.log(nested.myFlat());    // [1, 2, 3, 4, [5, 6]]
console.log(nested.myFlat(2));   // [1, 2, 3, 4, 5, 6]
console.log(nested.myFlat(Infinity)); // [1, 2, 3, 4, 5, 6]`,
  },
  {
    id: 'array-flatmap',
    name: 'Array.prototype.flatMap',
    category: 'array',
    icon: 'data_array',
    standard: 'ES2019',
    tags: ['Transform', 'Array'],
    description: 'Maps each element using a mapping function, then flattens the result into a new array (depth 1).',
    code: `Array.prototype.myFlatMap = function(callback, thisArg) {
  if (typeof callback !== 'function') {
    throw new TypeError(callback + ' is not a function');
  }
  const result = [];
  for (let i = 0; i < this.length; i++) {
    if (i in this) {
      const mapped = callback.call(thisArg, this[i], i, this);
      if (Array.isArray(mapped)) {
        for (let j = 0; j < mapped.length; j++) {
          result.push(mapped[j]);
        }
      } else {
        result.push(mapped);
      }
    }
  }
  return result;
};`,
    testCode: `const sentences = ["hello world", "foo bar"];
const words = sentences.myFlatMap(s => s.split(" "));
console.log(words); // ["hello", "world", "foo", "bar"]`,
  },

  // ── Promise Methods ──
  {
    id: 'promise-all',
    name: 'Promise.all',
    category: 'promise',
    icon: 'account_tree',
    standard: 'ES6',
    tags: ['Async', 'Promise'],
    description: 'Takes an iterable of promises and returns a single Promise that resolves when all resolve.',
    code: `Promise.myAll = function(promises) {
  return new Promise((resolve, reject) => {
    const results = [];
    let completed = 0;
    const promiseArr = Array.from(promises);

    if (promiseArr.length === 0) {
      resolve([]);
      return;
    }

    promiseArr.forEach((promise, index) => {
      Promise.resolve(promise).then(value => {
        results[index] = value;
        completed++;
        if (completed === promiseArr.length) {
          resolve(results);
        }
      }).catch(reject);
    });
  });
};`,
    testCode: `const p1 = Promise.resolve(1);
const p2 = Promise.resolve(2);
const p3 = Promise.resolve(3);

Promise.myAll([p1, p2, p3]).then(values => {
  console.log(values); // [1, 2, 3]
});`,
  },
  {
    id: 'promise-allsettled',
    name: 'Promise.allSettled',
    category: 'promise',
    icon: 'account_tree',
    standard: 'ES2020',
    tags: ['Async', 'Promise'],
    description: 'Returns a promise that resolves after all promises have settled (fulfilled or rejected).',
    code: `Promise.myAllSettled = function(promises) {
  return new Promise((resolve) => {
    const results = [];
    let completed = 0;
    const promiseArr = Array.from(promises);

    if (promiseArr.length === 0) {
      resolve([]);
      return;
    }

    promiseArr.forEach((promise, index) => {
      Promise.resolve(promise)
        .then(value => {
          results[index] = { status: 'fulfilled', value };
        })
        .catch(reason => {
          results[index] = { status: 'rejected', reason };
        })
        .finally(() => {
          completed++;
          if (completed === promiseArr.length) {
            resolve(results);
          }
        });
    });
  });
};`,
    testCode: `const p1 = Promise.resolve('ok');
const p2 = Promise.reject('fail');
const p3 = Promise.resolve(42);

Promise.myAllSettled([p1, p2, p3]).then(results => {
  console.log(results);
  // [{status:'fulfilled',value:'ok'}, {status:'rejected',reason:'fail'}, {status:'fulfilled',value:42}]
});`,
  },
  {
    id: 'promise-race',
    name: 'Promise.race',
    category: 'promise',
    icon: 'account_tree',
    standard: 'ES6',
    tags: ['Async', 'Promise'],
    description: 'Returns a promise that fulfills or rejects as soon as one of the promises settles.',
    code: `Promise.myRace = function(promises) {
  return new Promise((resolve, reject) => {
    const promiseArr = Array.from(promises);
    promiseArr.forEach(promise => {
      Promise.resolve(promise).then(resolve).catch(reject);
    });
  });
};`,
    testCode: `const slow = new Promise(res => setTimeout(() => res('slow'), 200));
const fast = new Promise(res => setTimeout(() => res('fast'), 100));

Promise.myRace([slow, fast]).then(winner => {
  console.log(winner); // 'fast'
});`,
  },
  {
    id: 'promise-any',
    name: 'Promise.any',
    category: 'promise',
    icon: 'account_tree',
    standard: 'ES2021',
    tags: ['Async', 'Promise'],
    description: 'Takes an iterable and returns the first fulfilled promise, or rejects with AggregateError.',
    code: `Promise.myAny = function(promises) {
  return new Promise((resolve, reject) => {
    const errors = [];
    let rejected = 0;
    const promiseArr = Array.from(promises);

    if (promiseArr.length === 0) {
      reject(new AggregateError([], 'All promises were rejected'));
      return;
    }

    promiseArr.forEach((promise, index) => {
      Promise.resolve(promise)
        .then(resolve)
        .catch(error => {
          errors[index] = error;
          rejected++;
          if (rejected === promiseArr.length) {
            reject(new AggregateError(errors, 'All promises were rejected'));
          }
        });
    });
  });
};`,
    testCode: `const p1 = Promise.reject('error1');
const p2 = Promise.resolve('success');
const p3 = Promise.reject('error2');

Promise.myAny([p1, p2, p3]).then(value => {
  console.log(value); // 'success'
});`,
  },
  {
    id: 'promise-finally',
    name: 'Promise.prototype.finally',
    category: 'promise',
    icon: 'sync_alt',
    standard: 'ES2018',
    tags: ['Async', 'Flow'],
    description: 'Returns a Promise that is settled when the original promise is settled. The callback is called regardless.',
    code: `Promise.prototype.myFinally = function(callback) {
  return this.then(
    value => Promise.resolve(callback()).then(() => value),
    reason => Promise.resolve(callback()).then(() => { throw reason; })
  );
};`,
    testCode: `let loading = true;

Promise.resolve('data')
  .then(data => {
    console.log('Got:', data);
    return data;
  })
  .myFinally(() => {
    loading = false;
    console.log('Loading:', loading); // Loading: false
  });`,
  },

  // ── Object Methods ──
  {
    id: 'object-assign',
    name: 'Object.assign',
    category: 'object',
    icon: 'layers',
    standard: 'ES6',
    tags: ['Object', 'Merge'],
    description: 'Copies all enumerable own properties from one or more source objects to a target object.',
    code: `Object.myAssign = function(target, ...sources) {
  if (target == null) {
    throw new TypeError('Cannot convert undefined or null to object');
  }
  const to = Object(target);

  for (const source of sources) {
    if (source != null) {
      for (const key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          to[key] = source[key];
        }
      }
      // Handle Symbol properties
      const symbols = Object.getOwnPropertySymbols(source);
      for (const sym of symbols) {
        if (Object.prototype.propertyIsEnumerable.call(source, sym)) {
          to[sym] = source[sym];
        }
      }
    }
  }
  return to;
};`,
    testCode: `const target = { a: 1 };
const source = { b: 2, c: 3 };
const result = Object.myAssign(target, source);
console.log(result); // { a: 1, b: 2, c: 3 }
console.log(target === result); // true`,
  },
  {
    id: 'object-create',
    name: 'Object.create',
    category: 'object',
    icon: 'layers',
    standard: 'ES5',
    tags: ['Object', 'Prototype'],
    description: 'Creates a new object using an existing object as the prototype.',
    code: `Object.myCreate = function(proto, propertiesObject) {
  if (typeof proto !== 'object' && typeof proto !== 'function') {
    throw new TypeError('Object prototype may only be an Object or null');
  }
  function F() {}
  F.prototype = proto;
  const obj = new F();

  if (propertiesObject !== undefined) {
    Object.defineProperties(obj, propertiesObject);
  }
  return obj;
};`,
    testCode: `const person = {
  greet() {
    console.log('Hi, I am ' + this.name);
  }
};

const john = Object.myCreate(person);
john.name = 'John';
john.greet(); // Hi, I am John
console.log(Object.getPrototypeOf(john) === person); // true`,
  },
  {
    id: 'object-entries',
    name: 'Object.entries',
    category: 'object',
    icon: 'layers',
    standard: 'ES2017',
    tags: ['Object', 'Utility'],
    description: 'Returns an array of a given object\'s own enumerable string-keyed property [key, value] pairs.',
    code: `Object.myEntries = function(obj) {
  if (obj == null) {
    throw new TypeError('Cannot convert undefined or null to object');
  }
  const entries = [];
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      entries.push([key, obj[key]]);
    }
  }
  return entries;
};`,
    testCode: `const obj = { name: 'Alice', age: 30, city: 'NYC' };
const entries = Object.myEntries(obj);
console.log(entries);
// [['name','Alice'], ['age',30], ['city','NYC']]`,
  },
  {
    id: 'object-fromentries',
    name: 'Object.fromEntries',
    category: 'object',
    icon: 'layers',
    standard: 'ES2019',
    tags: ['Object', 'Utility'],
    description: 'Transforms a list of key-value pairs into an object.',
    code: `Object.myFromEntries = function(iterable) {
  const obj = {};
  for (const [key, value] of iterable) {
    obj[key] = value;
  }
  return obj;
};`,
    testCode: `const entries = [['name', 'Bob'], ['age', 25]];
const obj = Object.myFromEntries(entries);
console.log(obj); // { name: 'Bob', age: 25 }

// From Map
const map = new Map([['x', 1], ['y', 2]]);
console.log(Object.myFromEntries(map)); // { x: 1, y: 2 }`,
  },

  // ── Function Methods ──
  {
    id: 'function-bind',
    name: 'Function.prototype.bind',
    category: 'function',
    icon: 'link',
    standard: 'ES5',
    tags: ['Context', 'Binding'],
    description: 'Creates a new function with its this keyword set to the provided value, with a given sequence of arguments.',
    code: `Function.prototype.myBind = function(context, ...boundArgs) {
  if (typeof this !== 'function') {
    throw new TypeError(this + ' is not a function');
  }
  const fn = this;

  return function bound(...args) {
    // Support usage with new operator
    if (new.target) {
      return new fn(...boundArgs, ...args);
    }
    return fn.apply(context, [...boundArgs, ...args]);
  };
};`,
    testCode: `const module = {
  x: 42,
  getX: function() { return this.x; }
};

const unboundGetX = module.getX;
console.log(unboundGetX()); // undefined

const boundGetX = unboundGetX.myBind(module);
console.log(boundGetX()); // 42

// Partial application
function multiply(a, b) { return a * b; }
const double = multiply.myBind(null, 2);
console.log(double(5)); // 10`,
  },
  {
    id: 'function-call',
    name: 'Function.prototype.call',
    category: 'function',
    icon: 'link',
    standard: 'ES3',
    tags: ['Context', 'Invocation'],
    description: 'Calls a function with a given this value and arguments provided individually.',
    code: `Function.prototype.myCall = function(context, ...args) {
  if (typeof this !== 'function') {
    throw new TypeError(this + ' is not a function');
  }
  context = context != null ? Object(context) : globalThis;
  const key = Symbol('fn');
  context[key] = this;
  const result = context[key](...args);
  delete context[key];
  return result;
};`,
    testCode: `function greet(greeting, punctuation) {
  return greeting + ', ' + this.name + punctuation;
}

const person = { name: 'Alice' };
console.log(greet.myCall(person, 'Hello', '!')); // Hello, Alice!`,
  },
  {
    id: 'function-apply',
    name: 'Function.prototype.apply',
    category: 'function',
    icon: 'link',
    standard: 'ES3',
    tags: ['Context', 'Invocation'],
    description: 'Calls a function with a given this value and arguments as an array.',
    code: `Function.prototype.myApply = function(context, argsArray) {
  if (typeof this !== 'function') {
    throw new TypeError(this + ' is not a function');
  }
  context = context != null ? Object(context) : globalThis;
  const args = argsArray ? Array.from(argsArray) : [];
  const key = Symbol('fn');
  context[key] = this;
  const result = context[key](...args);
  delete context[key];
  return result;
};`,
    testCode: `function sum() {
  let total = 0;
  for (let i = 0; i < arguments.length; i++) {
    total += arguments[i];
  }
  return total;
}

console.log(sum.myApply(null, [1, 2, 3, 4])); // 10

const nums = [5, 10, 15, 20];
console.log(Math.max.myApply(null, nums)); // 20`,
  },

  // ── String Methods ──
  {
    id: 'string-replaceall',
    name: 'String.prototype.replaceAll',
    category: 'string',
    icon: 'text_fields',
    standard: 'ES2021',
    tags: ['String', 'Utility'],
    description: 'Returns a new string with all matches of a pattern replaced by a replacement.',
    code: `String.prototype.myReplaceAll = function(search, replacement) {
  if (search instanceof RegExp) {
    if (!search.global) {
      throw new TypeError('String.prototype.replaceAll called with a non-global RegExp');
    }
    return this.replace(search, replacement);
  }
  return this.split(search).join(replacement);
};`,
    testCode: `const str = 'hello world, hello JavaScript';
console.log(str.myReplaceAll('hello', 'hi'));
// 'hi world, hi JavaScript'

console.log('aabbcc'.myReplaceAll('b', '_'));
// 'aa__cc'`,
  },
  {
    id: 'string-trim',
    name: 'String.prototype.trim',
    category: 'string',
    icon: 'text_fields',
    standard: 'ES5',
    tags: ['String', 'Utility'],
    description: 'Removes whitespace from both ends of a string.',
    code: `String.prototype.myTrim = function() {
  return this.replace(/^[\\s\\uFEFF\\xA0]+|[\\s\\uFEFF\\xA0]+$/g, '');
};

String.prototype.myTrimStart = function() {
  return this.replace(/^[\\s\\uFEFF\\xA0]+/, '');
};

String.prototype.myTrimEnd = function() {
  return this.replace(/[\\s\\uFEFF\\xA0]+$/, '');
};`,
    testCode: `const str = '   Hello World   ';
console.log(str.myTrim());      // 'Hello World'
console.log(str.myTrimStart()); // 'Hello World   '
console.log(str.myTrimEnd());   // '   Hello World'`,
  },
  {
    id: 'string-includes',
    name: 'String.prototype.includes',
    category: 'string',
    icon: 'text_fields',
    standard: 'ES6',
    tags: ['String', 'Search'],
    description: 'Determines whether a string contains the characters of a specified string.',
    code: `String.prototype.myIncludes = function(searchString, position) {
  if (searchString instanceof RegExp) {
    throw new TypeError('First argument must not be a RegExp');
  }
  if (position === undefined) position = 0;
  return this.indexOf(searchString, position) !== -1;
};`,
    testCode: `const str = 'Hello, World!';
console.log(str.myIncludes('World'));  // true
console.log(str.myIncludes('world'));  // false (case-sensitive)
console.log(str.myIncludes('Hello', 1)); // false`,
  },

  // ── Miscellaneous ──
  {
    id: 'debounce',
    name: 'debounce',
    category: 'misc',
    icon: 'timer',
    standard: 'Utility',
    tags: ['Performance', 'Timing'],
    description: 'Creates a debounced function that delays invoking func until after wait milliseconds.',
    code: `function debounce(func, wait, immediate) {
  let timeout;
  return function executedFunction(...args) {
    const context = this;
    const later = function() {
      timeout = null;
      if (!immediate) func.apply(context, args);
    };
    const callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func.apply(context, args);
  };
}`,
    testCode: `const log = debounce(() => {
  console.log('Debounced!');
}, 300);

log(); // Will only execute after 300ms of inactivity
log();
log(); // Only this last call triggers the function`,
  },
  {
    id: 'throttle',
    name: 'throttle',
    category: 'misc',
    icon: 'speed',
    standard: 'Utility',
    tags: ['Performance', 'Timing'],
    description: 'Creates a throttled function that only invokes func at most once per every wait milliseconds.',
    code: `function throttle(func, limit) {
  let lastFunc;
  let lastRan;
  return function throttled(...args) {
    const context = this;
    if (!lastRan) {
      func.apply(context, args);
      lastRan = Date.now();
    } else {
      clearTimeout(lastFunc);
      lastFunc = setTimeout(function() {
        if ((Date.now() - lastRan) >= limit) {
          func.apply(context, args);
          lastRan = Date.now();
        }
      }, limit - (Date.now() - lastRan));
    }
  };
}`,
    testCode: `const log = throttle(() => {
  console.log('Throttled!', Date.now());
}, 1000);

// Even if called rapidly, executes at most once per second
log();
log();
log();`,
  },
  {
    id: 'deep-clone',
    name: 'deepClone',
    category: 'misc',
    icon: 'content_copy',
    standard: 'Utility',
    tags: ['Object', 'Clone'],
    description: 'Creates a deep copy of an object, handling nested objects, arrays, dates, and more.',
    code: `function deepClone(obj, seen = new WeakMap()) {
  // Handle primitives and null
  if (obj === null || typeof obj !== 'object') return obj;

  // Handle circular references
  if (seen.has(obj)) return seen.get(obj);

  // Handle Date
  if (obj instanceof Date) return new Date(obj.getTime());

  // Handle RegExp
  if (obj instanceof RegExp) return new RegExp(obj.source, obj.flags);

  // Handle Map
  if (obj instanceof Map) {
    const map = new Map();
    seen.set(obj, map);
    obj.forEach((val, key) => map.set(deepClone(key, seen), deepClone(val, seen)));
    return map;
  }

  // Handle Set
  if (obj instanceof Set) {
    const set = new Set();
    seen.set(obj, set);
    obj.forEach(val => set.add(deepClone(val, seen)));
    return set;
  }

  // Handle Array and Object
  const clone = Array.isArray(obj) ? [] : {};
  seen.set(obj, clone);
  for (const key of Reflect.ownKeys(obj)) {
    clone[key] = deepClone(obj[key], seen);
  }
  return clone;
}`,
    testCode: `const original = {
  name: 'test',
  nested: { a: 1, b: [2, 3] },
  date: new Date(),
  regex: /hello/gi
};

const cloned = deepClone(original);
cloned.nested.a = 99;
console.log(original.nested.a); // 1 (unaffected)
console.log(cloned.nested.a);   // 99`,
  },
  {
    id: 'new-operator',
    name: 'new operator',
    category: 'misc',
    icon: 'add_box',
    standard: 'ES1',
    tags: ['Core', 'OOP'],
    description: 'Simulates the new operator behavior: creates object, links prototype, calls constructor.',
    code: `function myNew(constructor, ...args) {
  // 1. Create a new object with constructor's prototype
  const obj = Object.create(constructor.prototype);

  // 2. Execute constructor with the new object as 'this'
  const result = constructor.apply(obj, args);

  // 3. If constructor returns an object, use that; otherwise use our object
  return result instanceof Object ? result : obj;
}`,
    testCode: `function Person(name, age) {
  this.name = name;
  this.age = age;
}
Person.prototype.greet = function() {
  return 'Hi, I am ' + this.name;
};

const p = myNew(Person, 'Alice', 30);
console.log(p.name);    // Alice
console.log(p.greet()); // Hi, I am Alice
console.log(p instanceof Person); // true`,
  },
  {
    id: 'instanceof-operator',
    name: 'instanceof operator',
    category: 'misc',
    icon: 'check_circle',
    standard: 'ES1',
    tags: ['Core', 'OOP'],
    description: 'Checks if the prototype property of a constructor appears anywhere in the prototype chain of an object.',
    code: `function myInstanceOf(obj, constructor) {
  if (typeof constructor !== 'function') {
    throw new TypeError('Right-hand side is not callable');
  }
  if (obj === null || (typeof obj !== 'object' && typeof obj !== 'function')) {
    return false;
  }

  let proto = Object.getPrototypeOf(obj);
  const targetProto = constructor.prototype;

  while (proto !== null) {
    if (proto === targetProto) return true;
    proto = Object.getPrototypeOf(proto);
  }
  return false;
}`,
    testCode: `function Animal() {}
function Dog() {}
Dog.prototype = Object.create(Animal.prototype);

const dog = new Dog();
console.log(myInstanceOf(dog, Dog));    // true
console.log(myInstanceOf(dog, Animal)); // true
console.log(myInstanceOf(dog, Array));  // false`,
  },
  {
    id: 'curry',
    name: 'curry',
    category: 'misc',
    icon: 'merge_type',
    standard: 'Utility',
    tags: ['Functional', 'Pattern'],
    description: 'Transforms a function so it can be called with arguments one at a time.',
    code: `function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    return function(...nextArgs) {
      return curried.apply(this, [...args, ...nextArgs]);
    };
  };
}`,
    testCode: `function add(a, b, c) {
  return a + b + c;
}

const curriedAdd = curry(add);
console.log(curriedAdd(1)(2)(3));    // 6
console.log(curriedAdd(1, 2)(3));    // 6
console.log(curriedAdd(1)(2, 3));    // 6
console.log(curriedAdd(1, 2, 3));    // 6`,
  },
  {
    id: 'event-emitter',
    name: 'EventEmitter',
    category: 'misc',
    icon: 'sensors',
    standard: 'Utility',
    tags: ['Pattern', 'Events'],
    description: 'A simple pub/sub event system with on, off, emit, and once methods.',
    code: `class EventEmitter {
  constructor() {
    this.events = {};
  }

  on(event, listener) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(listener);
    return this;
  }

  off(event, listener) {
    if (!this.events[event]) return this;
    this.events[event] = this.events[event].filter(l => l !== listener);
    return this;
  }

  emit(event, ...args) {
    if (!this.events[event]) return false;
    this.events[event].forEach(listener => listener.apply(this, args));
    return true;
  }

  once(event, listener) {
    const wrapper = (...args) => {
      listener.apply(this, args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
    return this;
  }
}`,
    testCode: `const emitter = new EventEmitter();

emitter.on('greet', name => console.log('Hello, ' + name));
emitter.once('greet', name => console.log('(first time) Hi ' + name));

emitter.emit('greet', 'Alice');
// Hello, Alice
// (first time) Hi Alice

emitter.emit('greet', 'Bob');
// Hello, Bob  (once handler is gone)`,
  },
  {
    id: 'memoize',
    name: 'memoize',
    category: 'misc',
    icon: 'memory',
    standard: 'Utility',
    tags: ['Performance', 'Cache'],
    description: 'Returns a memoized version of a function that caches results based on arguments.',
    code: `function memoize(fn) {
  const cache = new Map();
  return function memoized(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}`,
    testCode: `let callCount = 0;
const expensive = memoize((n) => {
  callCount++;
  return n * n;
});

console.log(expensive(5)); // 25
console.log(expensive(5)); // 25 (cached)
console.log(expensive(3)); // 9
console.log('Call count:', callCount); // 2 (not 3)`,
  },
  {
    id: 'compose',
    name: 'compose / pipe',
    category: 'misc',
    icon: 'merge_type',
    standard: 'Utility',
    tags: ['Functional', 'Pattern'],
    description: 'Compose executes right-to-left, pipe executes left-to-right. Both chain functions together.',
    code: `function compose(...fns) {
  return function composed(value) {
    return fns.reduceRight((acc, fn) => fn(acc), value);
  };
}

function pipe(...fns) {
  return function piped(value) {
    return fns.reduce((acc, fn) => fn(acc), value);
  };
}`,
    testCode: `const double = x => x * 2;
const addTen = x => x + 10;
const square = x => x * x;

const composed = compose(square, addTen, double);
console.log(composed(3)); // (3*2 + 10)^2 = 256

const piped = pipe(double, addTen, square);
console.log(piped(3)); // ((3*2) + 10)^2 = 256`,
  },
  {
    id: 'once',
    name: 'once',
    category: 'misc',
    icon: 'looks_one',
    standard: 'Utility',
    tags: ['Functional', 'Pattern'],
    description: 'Creates a function that can only be called once. Subsequent calls return the first result.',
    code: `function once(fn) {
  let called = false;
  let result;
  return function onced(...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}`,
    testCode: `const initialize = once(() => {
  console.log('Initialized!');
  return { ready: true };
});

const r1 = initialize();
console.log(r1); // { ready: true }
const r2 = initialize(); // no log, returns cached
console.log(r1 === r2); // true`,
  },
  {
    id: 'flatten-object',
    name: 'flattenObject',
    category: 'misc',
    icon: 'unfold_less',
    standard: 'Utility',
    tags: ['Object', 'Transform'],
    description: 'Flattens a nested object into a single-level object with dot-notation keys.',
    code: `function flattenObject(obj, prefix = '', result = {}) {
  for (const key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
    const newKey = prefix ? prefix + '.' + key : key;
    if (
      typeof obj[key] === 'object' &&
      obj[key] !== null &&
      !Array.isArray(obj[key])
    ) {
      flattenObject(obj[key], newKey, result);
    } else {
      result[newKey] = obj[key];
    }
  }
  return result;
}`,
    testCode: `const nested = {
  a: 1,
  b: { c: 2, d: { e: 3 } },
  f: [4, 5]
};
console.log(flattenObject(nested));
// { 'a': 1, 'b.c': 2, 'b.d.e': 3, 'f': [4, 5] }`,
  },
  {
    id: 'groupby',
    name: 'groupBy',
    category: 'misc',
    icon: 'workspaces',
    standard: 'Utility',
    tags: ['Array', 'Transform'],
    description: 'Groups array elements by a key returned from a callback function.',
    code: `function groupBy(arr, keyFn) {
  return arr.reduce((groups, item) => {
    const key = typeof keyFn === 'function' ? keyFn(item) : item[keyFn];
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
    return groups;
  }, {});
}`,
    testCode: `const people = [
  { name: 'Alice', dept: 'eng' },
  { name: 'Bob', dept: 'sales' },
  { name: 'Charlie', dept: 'eng' },
  { name: 'Diana', dept: 'sales' },
];

console.log(groupBy(people, 'dept'));
// { eng: [{name:'Alice',...}, {name:'Charlie',...}], sales: [...] }

console.log(groupBy([1,2,3,4,5,6], n => n % 2 === 0 ? 'even' : 'odd'));
// { odd: [1,3,5], even: [2,4,6] }`,
  },
  {
    id: 'chunk',
    name: 'chunk',
    category: 'misc',
    icon: 'grid_view',
    standard: 'Utility',
    tags: ['Array', 'Transform'],
    description: 'Splits an array into groups of a specified size.',
    code: `function chunk(arr, size) {
  if (size <= 0) throw new Error('Size must be positive');
  const result = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}`,
    testCode: `console.log(chunk([1,2,3,4,5], 2));
// [[1,2], [3,4], [5]]

console.log(chunk(['a','b','c','d'], 3));
// [['a','b','c'], ['d']]`,
  },
  {
    id: 'deep-equal',
    name: 'deepEqual',
    category: 'misc',
    icon: 'compare',
    standard: 'Utility',
    tags: ['Object', 'Compare'],
    description: 'Performs a deep comparison between two values to determine if they are equivalent.',
    code: `function deepEqual(a, b) {
  if (a === b) return true;
  if (a === null || b === null) return false;
  if (typeof a !== typeof b) return false;
  if (typeof a !== 'object') return false;

  if (Array.isArray(a) !== Array.isArray(b)) return false;

  const keysA = Object.keys(a);
  const keysB = Object.keys(b);

  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (!keysB.includes(key)) return false;
    if (!deepEqual(a[key], b[key])) return false;
  }
  return true;
}`,
    testCode: `console.log(deepEqual({ a: 1, b: { c: 2 } }, { a: 1, b: { c: 2 } })); // true
console.log(deepEqual({ a: 1 }, { a: 2 })); // false
console.log(deepEqual([1, [2, 3]], [1, [2, 3]])); // true
console.log(deepEqual([1, 2], [1, 3])); // false`,
  },
  {
    id: 'extend-prototype',
    name: 'Prototypal Inheritance',
    category: 'misc',
    icon: 'account_tree',
    standard: 'ES5',
    tags: ['Core', 'OOP'],
    description: 'Classical prototypal inheritance pattern: constructor stealing + prototype chaining.',
    code: `function inherits(Child, Parent) {
  Child.prototype = Object.create(Parent.prototype);
  Child.prototype.constructor = Child;
}

// Example usage
function Animal(name) {
  this.name = name;
}
Animal.prototype.speak = function() {
  return this.name + ' makes a sound.';
};

function Dog(name, breed) {
  Animal.call(this, name); // constructor stealing
  this.breed = breed;
}
inherits(Dog, Animal);

Dog.prototype.bark = function() {
  return this.name + ' barks!';
};`,
    testCode: `const dog = new Dog('Rex', 'Labrador');
console.log(dog.speak()); // Rex makes a sound.
console.log(dog.bark());  // Rex barks!
console.log(dog instanceof Dog);    // true
console.log(dog instanceof Animal); // true
console.log(dog.breed); // Labrador`,
  },

  // ── More Array Methods ──
  {
    id: 'array-from',
    name: 'Array.from',
    category: 'array',
    icon: 'data_array',
    standard: 'ES6',
    tags: ['Static', 'Array'],
    description: 'Creates a new array from an array-like or iterable object, with optional map function.',
    code: `Array.myFrom = function(arrayLike, mapFn, thisArg) {
  if (arrayLike == null) {
    throw new TypeError('Cannot convert undefined or null to object');
  }
  const items = Object(arrayLike);
  const len = items.length >>> 0;
  const result = [];

  for (let i = 0; i < len; i++) {
    const val = items[i];
    result[i] = mapFn ? mapFn.call(thisArg, val, i) : val;
  }
  return result;
};`,
    testCode: `console.log(Array.myFrom('hello'));
// ['h', 'e', 'l', 'l', 'o']

console.log(Array.myFrom({ 0: 'a', 1: 'b', length: 2 }));
// ['a', 'b']

console.log(Array.myFrom([1, 2, 3], x => x * 2));
// [2, 4, 6]`,
  },
  {
    id: 'array-isarray',
    name: 'Array.isArray',
    category: 'array',
    icon: 'data_array',
    standard: 'ES5',
    tags: ['Static', 'Array'],
    description: 'Determines whether the passed value is an Array.',
    code: `Array.myIsArray = function(value) {
  return Object.prototype.toString.call(value) === '[object Array]';
};`,
    testCode: `console.log(Array.myIsArray([1, 2, 3]));    // true
console.log(Array.myIsArray('hello'));       // false
console.log(Array.myIsArray({ length: 1 })); // false
console.log(Array.myIsArray(new Array()));  // true`,
  },
  {
    id: 'array-findindex',
    name: 'Array.prototype.findIndex',
    category: 'array',
    icon: 'data_array',
    standard: 'ES6',
    tags: ['Search', 'Array'],
    description: 'Returns the index of the first element that satisfies the testing function, or -1.',
    code: `Array.prototype.myFindIndex = function(callback, thisArg) {
  if (typeof callback !== 'function') {
    throw new TypeError(callback + ' is not a function');
  }
  for (let i = 0; i < this.length; i++) {
    if (i in this && callback.call(thisArg, this[i], i, this)) {
      return i;
    }
  }
  return -1;
};`,
    testCode: `const arr = [5, 12, 8, 130, 44];
console.log(arr.myFindIndex(x => x > 10)); // 1
console.log(arr.myFindIndex(x => x > 200)); // -1`,
  },
  {
    id: 'array-includes',
    name: 'Array.prototype.includes',
    category: 'array',
    icon: 'data_array',
    standard: 'ES2016',
    tags: ['Search', 'Array'],
    description: 'Determines whether an array includes a certain value, returning true or false.',
    code: `Array.prototype.myIncludes = function(searchElement, fromIndex) {
  let start = fromIndex || 0;
  if (start < 0) start = Math.max(0, this.length + start);

  for (let i = start; i < this.length; i++) {
    // Handle NaN comparison
    if (searchElement !== searchElement) {
      if (this[i] !== this[i]) return true;
    } else if (this[i] === searchElement) {
      return true;
    }
  }
  return false;
};`,
    testCode: `console.log([1, 2, 3].myIncludes(2));     // true
console.log([1, 2, 3].myIncludes(4));     // false
console.log([1, NaN, 3].myIncludes(NaN)); // true
console.log([1, 2, 3].myIncludes(2, 2));  // false`,
  },
  {
    id: 'array-reduceright',
    name: 'Array.prototype.reduceRight',
    category: 'array',
    icon: 'rebase_edit',
    standard: 'ES5',
    tags: ['Functional', 'Array'],
    description: 'Applies a function against an accumulator from right-to-left.',
    code: `Array.prototype.myReduceRight = function(callback, initialValue) {
  if (typeof callback !== 'function') {
    throw new TypeError(callback + ' is not a function');
  }
  let acc = initialValue;
  let i = this.length - 1;

  if (initialValue === undefined) {
    if (this.length === 0) {
      throw new TypeError('Reduce of empty array with no initial value');
    }
    acc = this[i--];
  }

  for (; i >= 0; i--) {
    if (i in this) {
      acc = callback(acc, this[i], i, this);
    }
  }
  return acc;
};`,
    testCode: `const nested = [[1, 2], [3, 4], [5, 6]];
const flat = nested.myReduceRight((acc, val) => acc.concat(val), []);
console.log(flat); // [5, 6, 3, 4, 1, 2]

const str = ['a', 'b', 'c'];
console.log(str.myReduceRight((a, b) => a + b)); // 'cba'`,
  },
  {
    id: 'array-fill',
    name: 'Array.prototype.fill',
    category: 'array',
    icon: 'data_array',
    standard: 'ES6',
    tags: ['Mutation', 'Array'],
    description: 'Fills all elements from a start index to an end index with a static value.',
    code: `Array.prototype.myFill = function(value, start, end) {
  const len = this.length;
  let s = start === undefined ? 0 : (start < 0 ? Math.max(len + start, 0) : Math.min(start, len));
  let e = end === undefined ? len : (end < 0 ? Math.max(len + end, 0) : Math.min(end, len));

  for (let i = s; i < e; i++) {
    this[i] = value;
  }
  return this;
};`,
    testCode: `console.log([1, 2, 3, 4].myFill(0));       // [0, 0, 0, 0]
console.log([1, 2, 3, 4].myFill(5, 1));    // [1, 5, 5, 5]
console.log([1, 2, 3, 4].myFill(6, 1, 3)); // [1, 6, 6, 4]`,
  },

  // ── More Object Methods ──
  {
    id: 'object-keys',
    name: 'Object.keys',
    category: 'object',
    icon: 'layers',
    standard: 'ES5',
    tags: ['Object', 'Utility'],
    description: 'Returns an array of a given object\'s own enumerable property names.',
    code: `Object.myKeys = function(obj) {
  if (obj == null) {
    throw new TypeError('Cannot convert undefined or null to object');
  }
  const result = [];
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      result.push(key);
    }
  }
  return result;
};`,
    testCode: `console.log(Object.myKeys({ a: 1, b: 2, c: 3 }));
// ['a', 'b', 'c']

console.log(Object.myKeys([])); // []
console.log(Object.myKeys({ 0: 'a', 1: 'b' })); // ['0', '1']`,
  },
  {
    id: 'object-values',
    name: 'Object.values',
    category: 'object',
    icon: 'layers',
    standard: 'ES2017',
    tags: ['Object', 'Utility'],
    description: 'Returns an array of a given object\'s own enumerable property values.',
    code: `Object.myValues = function(obj) {
  if (obj == null) {
    throw new TypeError('Cannot convert undefined or null to object');
  }
  const result = [];
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      result.push(obj[key]);
    }
  }
  return result;
};`,
    testCode: `console.log(Object.myValues({ a: 1, b: 2, c: 3 }));
// [1, 2, 3]

console.log(Object.myValues({ name: 'Alice', age: 30 }));
// ['Alice', 30]`,
  },
  {
    id: 'object-freeze',
    name: 'Object.freeze',
    category: 'object',
    icon: 'ac_unit',
    standard: 'ES5',
    tags: ['Object', 'Immutability'],
    description: 'Freezes an object: prevents new properties, removal, and changes to existing properties.',
    code: `Object.myFreeze = function(obj) {
  if (typeof obj !== 'object' || obj === null) return obj;

  // Get all property names
  const propNames = Object.getOwnPropertyNames(obj);

  // Make each property non-writable and non-configurable
  propNames.forEach(name => {
    const desc = Object.getOwnPropertyDescriptor(obj, name);
    if (desc && ('value' in desc)) {
      Object.defineProperty(obj, name, {
        writable: false,
        configurable: false
      });
    }
  });

  // Prevent new properties
  Object.preventExtensions(obj);
  return obj;
};`,
    testCode: `const obj = { a: 1, b: 2 };
Object.myFreeze(obj);

obj.a = 99;
console.log(obj.a); // 1 (unchanged)

obj.c = 3;
console.log(obj.c); // undefined (not added)

console.log(Object.isFrozen(obj)); // true`,
  },
  {
    id: 'object-is',
    name: 'Object.is',
    category: 'object',
    icon: 'layers',
    standard: 'ES6',
    tags: ['Object', 'Compare'],
    description: 'Determines whether two values are the same value. Handles NaN and -0 correctly.',
    code: `Object.myIs = function(a, b) {
  // Handle +0 vs -0
  if (a === 0 && b === 0) {
    return 1 / a === 1 / b;
  }
  // Handle NaN
  if (a !== a) {
    return b !== b;
  }
  return a === b;
};`,
    testCode: `console.log(Object.myIs(NaN, NaN));   // true  (unlike ===)
console.log(Object.myIs(0, -0));      // false (unlike ===)
console.log(Object.myIs(0, 0));       // true
console.log(Object.myIs('foo', 'foo')); // true
console.log(Object.myIs(null, null)); // true`,
  },

  // ── More String Methods ──
  {
    id: 'string-repeat',
    name: 'String.prototype.repeat',
    category: 'string',
    icon: 'text_fields',
    standard: 'ES6',
    tags: ['String', 'Utility'],
    description: 'Constructs and returns a new string containing the specified number of copies.',
    code: `String.prototype.myRepeat = function(count) {
  if (count < 0 || count === Infinity) {
    throw new RangeError('Invalid count value');
  }
  count = Math.floor(count);
  if (count === 0 || this.length === 0) return '';

  let result = '';
  let str = this.toString();
  while (count > 0) {
    if (count & 1) result += str;
    count >>= 1;
    if (count) str += str;
  }
  return result;
};`,
    testCode: `console.log('abc'.myRepeat(3));  // 'abcabcabc'
console.log('ha'.myRepeat(0));   // ''
console.log('-'.myRepeat(10));   // '----------'`,
  },
  {
    id: 'string-startswith',
    name: 'String.prototype.startsWith',
    category: 'string',
    icon: 'text_fields',
    standard: 'ES6',
    tags: ['String', 'Search'],
    description: 'Determines whether a string begins with the characters of a specified string.',
    code: `String.prototype.myStartsWith = function(searchString, position) {
  if (searchString instanceof RegExp) {
    throw new TypeError('First argument must not be a RegExp');
  }
  const pos = position || 0;
  return this.substring(pos, pos + searchString.length) === searchString;
};

String.prototype.myEndsWith = function(searchString, length) {
  if (searchString instanceof RegExp) {
    throw new TypeError('First argument must not be a RegExp');
  }
  const len = length === undefined ? this.length : length;
  return this.substring(len - searchString.length, len) === searchString;
};`,
    testCode: `const str = 'Hello, World!';
console.log(str.myStartsWith('Hello'));   // true
console.log(str.myStartsWith('World'));   // false
console.log(str.myStartsWith('World', 7)); // true

console.log(str.myEndsWith('!'));     // true
console.log(str.myEndsWith('World!')); // true`,
  },
  {
    id: 'string-padstart',
    name: 'String.prototype.padStart/End',
    category: 'string',
    icon: 'text_fields',
    standard: 'ES2017',
    tags: ['String', 'Format'],
    description: 'Pads the current string from the start or end with another string to reach a given length.',
    code: `String.prototype.myPadStart = function(targetLength, padString) {
  targetLength = Math.floor(targetLength) || 0;
  if (targetLength <= this.length) return String(this);
  padString = padString !== undefined ? String(padString) : ' ';
  if (padString.length === 0) return String(this);

  const padLen = targetLength - this.length;
  let padding = '';
  while (padding.length < padLen) {
    padding += padString;
  }
  return padding.slice(0, padLen) + this;
};

String.prototype.myPadEnd = function(targetLength, padString) {
  targetLength = Math.floor(targetLength) || 0;
  if (targetLength <= this.length) return String(this);
  padString = padString !== undefined ? String(padString) : ' ';
  if (padString.length === 0) return String(this);

  const padLen = targetLength - this.length;
  let padding = '';
  while (padding.length < padLen) {
    padding += padString;
  }
  return this + padding.slice(0, padLen);
};`,
    testCode: `console.log('5'.myPadStart(3, '0'));    // '005'
console.log('hi'.myPadStart(10, '-=')); // '-=-=-=-=hi'
console.log('42'.myPadEnd(5, '.'));     // '42...'
console.log('abc'.myPadEnd(8, 'XY'));   // 'abcXYXYX'`,
  },
  {
    id: 'string-charat',
    name: 'String.prototype.at',
    category: 'string',
    icon: 'text_fields',
    standard: 'ES2022',
    tags: ['String', 'Access'],
    description: 'Takes an integer value and returns the character at that index, supporting negative indices.',
    code: `String.prototype.myAt = function(index) {
  index = Math.trunc(index) || 0;
  if (index < 0) index += this.length;
  if (index < 0 || index >= this.length) return undefined;
  return this.charAt(index);
};

// Also works for arrays
Array.prototype.myAt = function(index) {
  index = Math.trunc(index) || 0;
  if (index < 0) index += this.length;
  if (index < 0 || index >= this.length) return undefined;
  return this[index];
};`,
    testCode: `console.log('hello'.myAt(0));   // 'h'
console.log('hello'.myAt(-1));  // 'o'
console.log('hello'.myAt(-2));  // 'l'

console.log([10,20,30].myAt(-1)); // 30`,
  },

  // ── Number / Math ──
  {
    id: 'number-isnan',
    name: 'Number.isNaN',
    category: 'number',
    icon: 'calculate',
    standard: 'ES6',
    tags: ['Number', 'Check'],
    description: 'Determines whether the passed value is NaN (more reliable than global isNaN).',
    code: `Number.myIsNaN = function(value) {
  // NaN is the only value not equal to itself
  return typeof value === 'number' && value !== value;
};

Number.myIsFinite = function(value) {
  return typeof value === 'number' && isFinite(value);
};

Number.myIsInteger = function(value) {
  return typeof value === 'number' &&
    isFinite(value) &&
    Math.floor(value) === value;
};`,
    testCode: `console.log(Number.myIsNaN(NaN));       // true
console.log(Number.myIsNaN('NaN'));     // false (unlike global isNaN)
console.log(Number.myIsNaN(undefined)); // false

console.log(Number.myIsFinite(42));       // true
console.log(Number.myIsFinite(Infinity)); // false

console.log(Number.myIsInteger(5));   // true
console.log(Number.myIsInteger(5.5)); // false`,
  },
  {
    id: 'math-clamp',
    name: 'Math.clamp / Math.lerp',
    category: 'number',
    icon: 'calculate',
    standard: 'Utility',
    tags: ['Math', 'Utility'],
    description: 'Clamp restricts a value within a range. Lerp linearly interpolates between two values.',
    code: `Math.myClamp = function(value, min, max) {
  return Math.min(Math.max(value, min), max);
};

Math.myLerp = function(start, end, t) {
  return start + (end - start) * t;
};

Math.myMapRange = function(value, inMin, inMax, outMin, outMax) {
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin);
};`,
    testCode: `console.log(Math.myClamp(15, 0, 10)); // 10
console.log(Math.myClamp(-5, 0, 10)); // 0
console.log(Math.myClamp(5, 0, 10));  // 5

console.log(Math.myLerp(0, 100, 0.5)); // 50
console.log(Math.myLerp(0, 100, 0.25)); // 25

console.log(Math.myMapRange(5, 0, 10, 0, 100)); // 50`,
  },

  // ── Async Patterns ──
  {
    id: 'promise-constructor',
    name: 'Promise (constructor)',
    category: 'async',
    icon: 'account_tree',
    standard: 'ES6',
    tags: ['Async', 'Core'],
    description: 'A simplified implementation of the Promise constructor with then, catch, and chaining.',
    code: `class MyPromise {
  constructor(executor) {
    this.state = 'pending';
    this.value = undefined;
    this.handlers = [];

    const resolve = (value) => {
      if (this.state !== 'pending') return;
      if (value instanceof MyPromise) {
        value.then(resolve, reject);
        return;
      }
      this.state = 'fulfilled';
      this.value = value;
      this.handlers.forEach(h => h.onFulfilled(value));
    };

    const reject = (reason) => {
      if (this.state !== 'pending') return;
      this.state = 'rejected';
      this.value = reason;
      this.handlers.forEach(h => h.onRejected(reason));
    };

    try {
      executor(resolve, reject);
    } catch (err) {
      reject(err);
    }
  }

  then(onFulfilled, onRejected) {
    return new MyPromise((resolve, reject) => {
      const handle = () => {
        try {
          if (this.state === 'fulfilled') {
            const result = onFulfilled ? onFulfilled(this.value) : this.value;
            resolve(result);
          } else if (this.state === 'rejected') {
            if (onRejected) {
              resolve(onRejected(this.value));
            } else {
              reject(this.value);
            }
          }
        } catch (err) {
          reject(err);
        }
      };

      if (this.state === 'pending') {
        this.handlers.push({ onFulfilled: () => handle(), onRejected: () => handle() });
      } else {
        queueMicrotask(handle);
      }
    });
  }

  catch(onRejected) {
    return this.then(null, onRejected);
  }
}`,
    testCode: `const p = new MyPromise((resolve) => {
  resolve(42);
});

p.then(val => {
  console.log('Resolved:', val); // 42
  return val * 2;
}).then(val => {
  console.log('Chained:', val); // 84
});`,
  },
  {
    id: 'sleep',
    name: 'sleep / delay',
    category: 'async',
    icon: 'bedtime',
    standard: 'Utility',
    tags: ['Async', 'Utility'],
    description: 'A Promise-based sleep function that pauses execution for a given number of milliseconds.',
    code: `function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function delay(fn, ms, ...args) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(fn(...args));
      } catch (err) {
        reject(err);
      }
    }, ms);
  });
}`,
    testCode: `async function demo() {
  console.log('Start');
  await sleep(100);
  console.log('After 100ms');

  const result = await delay((x) => x * 2, 50, 21);
  console.log('Delayed result:', result); // 42
}

demo();`,
  },
  {
    id: 'retry',
    name: 'retry',
    category: 'async',
    icon: 'refresh',
    standard: 'Utility',
    tags: ['Async', 'Resilience'],
    description: 'Retries an async function a specified number of times with optional delay between attempts.',
    code: `async function retry(fn, maxRetries = 3, delayMs = 1000) {
  let lastError;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastError = err;
      console.log('Attempt ' + attempt + ' failed: ' + err.message);
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, delayMs));
      }
    }
  }
  throw lastError;
}`,
    testCode: `let callCount = 0;

async function unstableApi() {
  callCount++;
  if (callCount < 3) throw new Error('Server error');
  return { data: 'success' };
}

retry(unstableApi, 3, 100)
  .then(result => console.log('Got:', result))
  .catch(err => console.log('Failed:', err.message));`,
  },
  {
    id: 'promisify',
    name: 'promisify',
    category: 'async',
    icon: 'transform',
    standard: 'Utility',
    tags: ['Async', 'Transform'],
    description: 'Converts a callback-style function into one that returns a Promise.',
    code: `function promisify(fn) {
  return function promisified(...args) {
    return new Promise((resolve, reject) => {
      fn(...args, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  };
}

// For functions with multiple callback args
function promisifyAll(obj) {
  const result = {};
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === 'function') {
      result[key + 'Async'] = promisify(obj[key].bind(obj));
    }
  }
  return result;
}`,
    testCode: `// Simulate Node.js callback-style function
function readFile(path, callback) {
  setTimeout(() => {
    if (path === 'missing.txt') {
      callback(new Error('File not found'));
    } else {
      callback(null, 'file contents of ' + path);
    }
  }, 10);
}

const readFileAsync = promisify(readFile);
readFileAsync('data.txt')
  .then(data => console.log(data))
  .catch(err => console.log(err.message));`,
  },
  {
    id: 'async-pool',
    name: 'asyncPool (concurrency)',
    category: 'async',
    icon: 'dynamic_feed',
    standard: 'Utility',
    tags: ['Async', 'Concurrency'],
    description: 'Runs async tasks with a concurrency limit. Only N tasks execute simultaneously.',
    code: `async function asyncPool(limit, items, fn) {
  const results = [];
  const executing = new Set();

  for (const [index, item] of items.entries()) {
    const promise = Promise.resolve().then(() => fn(item, index));
    results.push(promise);
    executing.add(promise);

    const clean = () => executing.delete(promise);
    promise.then(clean, clean);

    if (executing.size >= limit) {
      await Promise.race(executing);
    }
  }

  return Promise.all(results);
}`,
    testCode: `const urls = ['url1', 'url2', 'url3', 'url4', 'url5'];

async function fakeFetch(url) {
  console.log('Fetching:', url);
  await new Promise(r => setTimeout(r, 50));
  return url + '_data';
}

// Only 2 concurrent requests at a time
asyncPool(2, urls, fakeFetch).then(results => {
  console.log('All done:', results);
});`,
  },

  // ── Data Structures ──
  {
    id: 'lru-cache',
    name: 'LRU Cache',
    category: 'ds',
    icon: 'cached',
    standard: 'Utility',
    tags: ['Cache', 'Interview'],
    description: 'Least Recently Used cache with O(1) get and put using Map for ordering.',
    code: `class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) return -1;
    const val = this.cache.get(key);
    // Move to end (most recently used)
    this.cache.delete(key);
    this.cache.set(key, val);
    return val;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // Delete least recently used (first entry)
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
}`,
    testCode: `const cache = new LRUCache(3);
cache.put('a', 1);
cache.put('b', 2);
cache.put('c', 3);
console.log(cache.get('a')); // 1

cache.put('d', 4); // evicts 'b' (LRU)
console.log(cache.get('b')); // -1 (evicted)
console.log(cache.get('c')); // 3
console.log(cache.get('d')); // 4`,
  },
  {
    id: 'observable',
    name: 'Observable',
    category: 'ds',
    icon: 'visibility',
    standard: 'Utility',
    tags: ['Pattern', 'Reactive'],
    description: 'A simple Observable implementation with subscribe, pipe, and common operators.',
    code: `class Observable {
  constructor(subscribeFn) {
    this._subscribe = subscribeFn;
  }

  subscribe(observer) {
    const obs = typeof observer === 'function'
      ? { next: observer, error: () => {}, complete: () => {} }
      : observer;
    return this._subscribe(obs);
  }

  static of(...values) {
    return new Observable(observer => {
      values.forEach(v => observer.next(v));
      observer.complete();
      return { unsubscribe: () => {} };
    });
  }

  map(fn) {
    return new Observable(observer => {
      return this.subscribe({
        next: val => observer.next(fn(val)),
        error: err => observer.error(err),
        complete: () => observer.complete()
      });
    });
  }

  filter(predicate) {
    return new Observable(observer => {
      return this.subscribe({
        next: val => { if (predicate(val)) observer.next(val); },
        error: err => observer.error(err),
        complete: () => observer.complete()
      });
    });
  }
}`,
    testCode: `Observable.of(1, 2, 3, 4, 5)
  .filter(x => x % 2 === 0)
  .map(x => x * 10)
  .subscribe({
    next: val => console.log('Value:', val),
    complete: () => console.log('Done!')
  });
// Value: 20
// Value: 40
// Done!`,
  },
  {
    id: 'linked-list',
    name: 'LinkedList',
    category: 'ds',
    icon: 'linear_scale',
    standard: 'Utility',
    tags: ['Data Structure', 'Interview'],
    description: 'Singly linked list with append, prepend, find, delete, and toArray operations.',
    code: `class ListNode {
  constructor(value, next = null) {
    this.value = value;
    this.next = next;
  }
}

class LinkedList {
  constructor() {
    this.head = null;
    this.size = 0;
  }

  append(value) {
    const node = new ListNode(value);
    if (!this.head) { this.head = node; }
    else {
      let curr = this.head;
      while (curr.next) curr = curr.next;
      curr.next = node;
    }
    this.size++;
    return this;
  }

  prepend(value) {
    this.head = new ListNode(value, this.head);
    this.size++;
    return this;
  }

  delete(value) {
    if (!this.head) return null;
    if (this.head.value === value) {
      this.head = this.head.next;
      this.size--;
      return true;
    }
    let curr = this.head;
    while (curr.next) {
      if (curr.next.value === value) {
        curr.next = curr.next.next;
        this.size--;
        return true;
      }
      curr = curr.next;
    }
    return false;
  }

  toArray() {
    const arr = [];
    let curr = this.head;
    while (curr) {
      arr.push(curr.value);
      curr = curr.next;
    }
    return arr;
  }

  reverse() {
    let prev = null, curr = this.head;
    while (curr) {
      const next = curr.next;
      curr.next = prev;
      prev = curr;
      curr = next;
    }
    this.head = prev;
    return this;
  }
}`,
    testCode: `const list = new LinkedList();
list.append(1).append(2).append(3).prepend(0);
console.log(list.toArray()); // [0, 1, 2, 3]

list.delete(2);
console.log(list.toArray()); // [0, 1, 3]

list.reverse();
console.log(list.toArray()); // [3, 1, 0]
console.log('Size:', list.size); // 3`,
  },

  // ── React Internals ──
  {
    id: 'react-usestate',
    name: 'useState',
    category: 'react',
    icon: 'web',
    standard: 'React',
    tags: ['Hook', 'State'],
    description: 'Simplified implementation of React\'s useState hook with closure-based state management.',
    code: `// Simulated React module
const React = (() => {
  let hooks = [];
  let currentHook = 0;

  function useState(initialValue) {
    const hookIndex = currentHook;

    if (hooks[hookIndex] === undefined) {
      hooks[hookIndex] = typeof initialValue === 'function'
        ? initialValue()
        : initialValue;
    }

    const setState = (newValue) => {
      if (typeof newValue === 'function') {
        hooks[hookIndex] = newValue(hooks[hookIndex]);
      } else {
        hooks[hookIndex] = newValue;
      }
      // In real React, this triggers re-render
      console.log('[Re-render triggered]');
    };

    currentHook++;
    return [hooks[hookIndex], setState];
  }

  function render(Component) {
    currentHook = 0;
    const result = Component();
    console.log('Rendered:', result);
    return result;
  }

  function resetHooks() {
    hooks = [];
    currentHook = 0;
  }

  return { useState, render, resetHooks };
})();`,
    testCode: `function Counter() {
  const [count, setCount] = React.useState(0);
  const [name, setName] = React.useState('React');

  return {
    count,
    name,
    increment: () => setCount(prev => prev + 1),
    setName
  };
}

let app = React.render(Counter);
console.log('Count:', app.count); // 0
app.increment();
app = React.render(Counter);
console.log('Count:', app.count); // 1`,
  },
  {
    id: 'react-useeffect',
    name: 'useEffect',
    category: 'react',
    icon: 'web',
    standard: 'React',
    tags: ['Hook', 'Lifecycle'],
    description: 'Simplified implementation of React\'s useEffect hook with dependency tracking and cleanup.',
    code: `const ReactEffects = (() => {
  let hooks = [];
  let currentHook = 0;
  let pendingEffects = [];

  function useEffect(callback, deps) {
    const hookIndex = currentHook;
    const prevDeps = hooks[hookIndex]?.deps;
    const prevCleanup = hooks[hookIndex]?.cleanup;

    let hasChanged = true;
    if (prevDeps && deps) {
      hasChanged = deps.some((dep, i) => !Object.is(dep, prevDeps[i]));
    }

    if (hasChanged) {
      pendingEffects.push(() => {
        // Run cleanup from previous effect
        if (typeof prevCleanup === 'function') {
          prevCleanup();
        }
        // Run effect and store cleanup
        const cleanup = callback();
        hooks[hookIndex] = { deps, cleanup };
      });
    }

    currentHook++;
  }

  function runEffects() {
    pendingEffects.forEach(effect => effect());
    pendingEffects = [];
  }

  function render(Component) {
    currentHook = 0;
    pendingEffects = [];
    const result = Component();
    runEffects();
    return result;
  }

  return { useEffect, render };
})();`,
    testCode: `function TimerComponent() {
  ReactEffects.useEffect(() => {
    console.log('Effect: Component mounted');
    return () => console.log('Cleanup: Component unmounted');
  }, []);

  ReactEffects.useEffect(() => {
    console.log('Effect: Runs every render');
  });

  return 'TimerComponent';
}

console.log('--- First render ---');
ReactEffects.render(TimerComponent);

console.log('--- Second render ---');
ReactEffects.render(TimerComponent);`,
  },
  {
    id: 'react-usememo',
    name: 'useMemo / useCallback',
    category: 'react',
    icon: 'web',
    standard: 'React',
    tags: ['Hook', 'Performance'],
    description: 'Simplified implementation of useMemo (cached values) and useCallback (cached functions).',
    code: `const ReactMemo = (() => {
  let hooks = [];
  let currentHook = 0;

  function useMemo(factory, deps) {
    const hookIndex = currentHook;
    const prevHook = hooks[hookIndex];

    const hasChanged = !prevHook ||
      !deps ||
      deps.some((dep, i) => !Object.is(dep, prevHook.deps[i]));

    if (hasChanged) {
      const value = factory();
      hooks[hookIndex] = { value, deps };
      currentHook++;
      return value;
    }

    currentHook++;
    return prevHook.value;
  }

  function useCallback(callback, deps) {
    return useMemo(() => callback, deps);
  }

  function useRef(initialValue) {
    const hookIndex = currentHook;
    if (hooks[hookIndex] === undefined) {
      hooks[hookIndex] = { current: initialValue };
    }
    currentHook++;
    return hooks[hookIndex];
  }

  function render(Component) {
    currentHook = 0;
    return Component();
  }

  return { useMemo, useCallback, useRef, render };
})();`,
    testCode: `function ExpensiveComponent() {
  const expensive = ReactMemo.useMemo(() => {
    console.log('Computing expensive value...');
    return 42 * 42;
  }, []);

  const handleClick = ReactMemo.useCallback(() => {
    console.log('Button clicked');
  }, []);

  const renderCount = ReactMemo.useRef(0);
  renderCount.current++;

  console.log('Expensive:', expensive);
  console.log('Render #', renderCount.current);

  return { expensive, handleClick };
}

ReactMemo.render(ExpensiveComponent);
ReactMemo.render(ExpensiveComponent); // "Computing..." NOT logged again`,
  },
  {
    id: 'react-usereducer',
    name: 'useReducer',
    category: 'react',
    icon: 'web',
    standard: 'React',
    tags: ['Hook', 'State'],
    description: 'Implementation of useReducer for complex state logic with dispatch actions.',
    code: `const ReactReducer = (() => {
  let hooks = [];
  let currentHook = 0;

  function useReducer(reducer, initialState, init) {
    const hookIndex = currentHook;

    if (hooks[hookIndex] === undefined) {
      hooks[hookIndex] = init ? init(initialState) : initialState;
    }

    const dispatch = (action) => {
      hooks[hookIndex] = reducer(hooks[hookIndex], action);
      console.log('[Dispatch]', action.type, '→ State:', JSON.stringify(hooks[hookIndex]));
    };

    currentHook++;
    return [hooks[hookIndex], dispatch];
  }

  function render(Component) {
    currentHook = 0;
    return Component();
  }

  return { useReducer, render };
})();`,
    testCode: `function todoReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return [...state, { id: Date.now(), text: action.text, done: false }];
    case 'TOGGLE':
      return state.map(t => t.id === action.id ? { ...t, done: !t.done } : t);
    case 'DELETE':
      return state.filter(t => t.id !== action.id);
    default:
      return state;
  }
}

function TodoApp() {
  const [todos, dispatch] = ReactReducer.useReducer(todoReducer, []);

  dispatch({ type: 'ADD', text: 'Learn React' });
  dispatch({ type: 'ADD', text: 'Build app' });

  console.log('Todos:', todos.length);
  return { todos, dispatch };
}

ReactReducer.render(TodoApp);`,
  },
  {
    id: 'react-context',
    name: 'useContext / createContext',
    category: 'react',
    icon: 'web',
    standard: 'React',
    tags: ['Hook', 'Context'],
    description: 'Simplified implementation of React\'s Context API for passing data through the component tree.',
    code: `const ReactContext = (() => {
  function createContext(defaultValue) {
    const context = {
      _currentValue: defaultValue,

      Provider: function(value) {
        context._currentValue = value;
        console.log('[Context Provider] Value set to:', JSON.stringify(value));
      },

      Consumer: function(callback) {
        return callback(context._currentValue);
      }
    };
    return context;
  }

  function useContext(context) {
    return context._currentValue;
  }

  return { createContext, useContext };
})();`,
    testCode: `// Create a theme context
const ThemeContext = ReactContext.createContext('light');

// Provider sets the value
ThemeContext.Provider('dark');

// Consumer reads it
const theme = ReactContext.useContext(ThemeContext);
console.log('Current theme:', theme); // 'dark'

// Nested usage
const UserContext = ReactContext.createContext({ name: 'Guest' });
UserContext.Provider({ name: 'Alice', role: 'admin' });

const user = ReactContext.useContext(UserContext);
console.log('User:', user.name, '-', user.role);`,
  },
  {
    id: 'react-createelement',
    name: 'createElement / VDOM',
    category: 'react',
    icon: 'web',
    standard: 'React',
    tags: ['Core', 'VDOM'],
    description: 'React.createElement builds a virtual DOM tree. This shows how JSX translates to function calls.',
    code: `function createElement(type, props, ...children) {
  return {
    type,
    props: {
      ...props,
      children: children.map(child =>
        typeof child === 'object' ? child : createTextElement(child)
      )
    }
  };
}

function createTextElement(text) {
  return {
    type: 'TEXT_ELEMENT',
    props: {
      nodeValue: text,
      children: []
    }
  };
}

// Simple render to string (like SSR)
function renderToString(vnode) {
  if (vnode.type === 'TEXT_ELEMENT') {
    return vnode.props.nodeValue;
  }

  const attrs = Object.entries(vnode.props)
    .filter(([key]) => key !== 'children')
    .map(([key, val]) => key + '="' + val + '"')
    .join(' ');

  const children = vnode.props.children
    .map(child => renderToString(child))
    .join('');

  return '<' + vnode.type + (attrs ? ' ' + attrs : '') + '>' + children + '</' + vnode.type + '>';
}`,
    testCode: `// This is what JSX compiles to:
// <div className="app"><h1>Hello</h1><p>World</p></div>
const vdom = createElement('div', { className: 'app' },
  createElement('h1', null, 'Hello'),
  createElement('p', null, 'World')
);

console.log(JSON.stringify(vdom, null, 2));
console.log(renderToString(vdom));
// <div className="app"><h1>Hello</h1><p>World</p></div>`,
  },
  {
    id: 'react-memo',
    name: 'React.memo',
    category: 'react',
    icon: 'web',
    standard: 'React',
    tags: ['Performance', 'HOC'],
    description: 'A higher-order component that memoizes the result. Skips re-rendering if props are the same.',
    code: `function memo(Component, areEqual) {
  let prevProps = null;
  let prevResult = null;

  return function MemoizedComponent(props) {
    const isEqual = areEqual
      ? areEqual(prevProps, props)
      : shallowEqual(prevProps, props);

    if (prevProps !== null && isEqual) {
      console.log('[memo] Props unchanged, returning cached result');
      return prevResult;
    }

    console.log('[memo] Props changed, re-rendering');
    prevProps = { ...props };
    prevResult = Component(props);
    return prevResult;
  };
}

function shallowEqual(objA, objB) {
  if (objA === objB) return true;
  if (!objA || !objB) return false;

  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);

  if (keysA.length !== keysB.length) return false;

  return keysA.every(key => Object.is(objA[key], objB[key]));
}`,
    testCode: `function Greeting(props) {
  console.log('Rendering Greeting');
  return 'Hello, ' + props.name + '!';
}

const MemoGreeting = memo(Greeting);

// First render
console.log(MemoGreeting({ name: 'Alice' }));

// Same props — skipped!
console.log(MemoGreeting({ name: 'Alice' }));

// New props — re-renders
console.log(MemoGreeting({ name: 'Bob' }));`,
  },
  {
    id: 'react-reconciler',
    name: 'VDOM Diff (Reconciler)',
    category: 'react',
    icon: 'compare_arrows',
    standard: 'React',
    tags: ['Core', 'Algorithm'],
    description: 'Simplified Virtual DOM diffing algorithm that computes minimal DOM operations.',
    code: `function diff(oldTree, newTree) {
  const patches = [];

  function walk(oldNode, newNode, path) {
    if (!oldNode && newNode) {
      patches.push({ type: 'CREATE', path, node: newNode });
    } else if (oldNode && !newNode) {
      patches.push({ type: 'REMOVE', path });
    } else if (changed(oldNode, newNode)) {
      patches.push({ type: 'REPLACE', path, node: newNode });
    } else if (newNode.type) {
      // Diff props
      const propsDiff = diffProps(oldNode.props, newNode.props);
      if (propsDiff.length > 0) {
        patches.push({ type: 'UPDATE_PROPS', path, props: propsDiff });
      }
      // Diff children
      const oldChildren = oldNode.props.children || [];
      const newChildren = newNode.props.children || [];
      const maxLen = Math.max(oldChildren.length, newChildren.length);
      for (let i = 0; i < maxLen; i++) {
        walk(oldChildren[i], newChildren[i], path + '.' + i);
      }
    }
  }

  function changed(a, b) {
    return typeof a !== typeof b ||
      (typeof a === 'string' && a !== b) ||
      a.type !== b.type;
  }

  function diffProps(oldProps, newProps) {
    const changes = [];
    const allKeys = new Set([
      ...Object.keys(oldProps || {}),
      ...Object.keys(newProps || {})
    ]);
    allKeys.delete('children');
    for (const key of allKeys) {
      if (oldProps[key] !== newProps[key]) {
        changes.push({ key, value: newProps[key] });
      }
    }
    return changes;
  }

  walk(oldTree, newTree, 'root');
  return patches;
}`,
    testCode: `const oldTree = {
  type: 'div', props: { className: 'old', children: [
    { type: 'h1', props: { children: [{ type: 'TEXT_ELEMENT', props: { nodeValue: 'Hello' } }] } },
    { type: 'p', props: { children: [{ type: 'TEXT_ELEMENT', props: { nodeValue: 'World' } }] } }
  ]}
};

const newTree = {
  type: 'div', props: { className: 'new', children: [
    { type: 'h1', props: { children: [{ type: 'TEXT_ELEMENT', props: { nodeValue: 'Hello' } }] } },
    { type: 'span', props: { children: [{ type: 'TEXT_ELEMENT', props: { nodeValue: 'React!' } }] } }
  ]}
};

const patches = diff(oldTree, newTree);
patches.forEach(p => console.log(p.type, p.path, p.props || p.node?.type || ''));`,
  },
  {
    id: 'react-custom-hooks',
    name: 'Custom Hooks Patterns',
    category: 'react',
    icon: 'web',
    standard: 'React',
    tags: ['Hook', 'Pattern'],
    description: 'Common custom hook patterns: useToggle, usePrevious, useDebounce, useLocalStorage.',
    code: `// Simulated hooks runtime
const HooksRuntime = (() => {
  let hooks = [];
  let idx = 0;

  function useState(init) {
    const i = idx++;
    if (hooks[i] === undefined) hooks[i] = typeof init === 'function' ? init() : init;
    const setState = v => { hooks[i] = typeof v === 'function' ? v(hooks[i]) : v; };
    return [hooks[i], setState];
  }

  function useRef(init) {
    const i = idx++;
    if (hooks[i] === undefined) hooks[i] = { current: init };
    return hooks[i];
  }

  // ─── Custom Hooks ───

  function useToggle(initial = false) {
    const [value, setValue] = useState(initial);
    const toggle = () => setValue(prev => !prev);
    return [value, toggle];
  }

  function usePrevious(value) {
    const ref = useRef(undefined);
    const previous = ref.current;
    ref.current = value;
    return previous;
  }

  function useCounter(initial = 0) {
    const [count, setCount] = useState(initial);
    return {
      count,
      increment: () => setCount(c => c + 1),
      decrement: () => setCount(c => c - 1),
      reset: () => setCount(initial),
    };
  }

  function render(Component) {
    idx = 0;
    return Component();
  }

  return { useState, useRef, useToggle, usePrevious, useCounter, render };
})();`,
    testCode: `function App() {
  const [isDark, toggleTheme] = HooksRuntime.useToggle(false);
  const counter = HooksRuntime.useCounter(10);

  console.log('Dark mode:', isDark);
  console.log('Count:', counter.count);

  toggleTheme();
  counter.increment();
  counter.increment();

  return { isDark, counter };
}

let result = HooksRuntime.render(App);
result = HooksRuntime.render(App);
console.log('After updates — Dark:', result.isDark, 'Count:', result.counter.count);`,
  },
  {
    id: 'react-forwardref',
    name: 'forwardRef',
    category: 'react',
    icon: 'web',
    standard: 'React',
    tags: ['Pattern', 'Ref'],
    description: 'Allows passing a ref through a component to a child. Used for accessing DOM elements in parent.',
    code: `function forwardRef(renderFn) {
  return function ForwardRefComponent(props) {
    const { ref, ...restProps } = props;
    return renderFn(restProps, ref || { current: null });
  };
}

// Simulated ref object
function createRef() {
  return { current: null };
}`,
    testCode: `// A custom input component that exposes its "DOM node" via ref
const FancyInput = forwardRef(function(props, ref) {
  // In real React, ref.current would be the DOM element
  ref.current = {
    focus: () => console.log('Input focused!'),
    value: props.defaultValue || ''
  };

  console.log('FancyInput rendered with placeholder:', props.placeholder);
  return { type: 'input', props };
});

// Parent component using the ref
const inputRef = createRef();
FancyInput({ ref: inputRef, placeholder: 'Enter name...', defaultValue: 'Alice' });

// Parent can now access the child's imperative handle
console.log('Ref value:', inputRef.current.value);
inputRef.current.focus(); // "Input focused!"`,
  },
  {
    id: 'react-hoc',
    name: 'Higher-Order Component',
    category: 'react',
    icon: 'web',
    standard: 'React',
    tags: ['Pattern', 'Composition'],
    description: 'A function that takes a component and returns a new component with enhanced behavior.',
    code: `// HOC: withLoading
function withLoading(WrappedComponent) {
  return function WithLoadingComponent(props) {
    if (props.isLoading) {
      console.log('[withLoading] Showing spinner...');
      return { type: 'Spinner' };
    }
    return WrappedComponent(props);
  };
}

// HOC: withAuth
function withAuth(WrappedComponent) {
  return function WithAuthComponent(props) {
    if (!props.user) {
      console.log('[withAuth] Redirecting to login...');
      return { type: 'Redirect', to: '/login' };
    }
    console.log('[withAuth] User authenticated:', props.user.name);
    return WrappedComponent(props);
  };
}

// HOC: withLogger
function withLogger(WrappedComponent, componentName) {
  return function WithLoggerComponent(props) {
    console.log('[' + componentName + '] Rendering with props:', JSON.stringify(props));
    const result = WrappedComponent(props);
    console.log('[' + componentName + '] Rendered');
    return result;
  };
}`,
    testCode: `function UserProfile(props) {
  console.log('Rendering profile for', props.user.name);
  return { type: 'div', name: props.user.name };
}

// Compose HOCs
const Enhanced = withLogger(withAuth(withLoading(UserProfile)), 'UserProfile');

// Test: loading state
Enhanced({ isLoading: true });

// Test: no auth
Enhanced({ isLoading: false, user: null });

// Test: authenticated
Enhanced({ isLoading: false, user: { name: 'Alice' } });`,
  },
  {
    id: 'react-render-props',
    name: 'Render Props Pattern',
    category: 'react',
    icon: 'web',
    standard: 'React',
    tags: ['Pattern', 'Composition'],
    description: 'A technique for sharing code between components using a prop whose value is a function.',
    code: `// Mouse position tracker using render props
function MouseTracker(props) {
  // Simulate mouse state
  const mouseState = { x: 100, y: 200 };

  console.log('[MouseTracker] Tracking mouse at', mouseState.x, mouseState.y);

  // Call the render prop with the current state
  return props.render(mouseState);
}

// Data fetcher using render props
function DataFetcher(props) {
  // Simulate fetch lifecycle
  const states = {
    loading: { loading: true, data: null, error: null },
    success: { loading: false, data: props.mockData, error: null },
    error: { loading: false, data: null, error: 'Network Error' },
  };

  const state = states[props.simulateState || 'success'];
  console.log('[DataFetcher] State:', props.simulateState || 'success');

  // Render prop pattern — child decides how to render
  return props.children(state);
}`,
    testCode: `// Using MouseTracker
const result1 = MouseTracker({
  render: (mouse) => {
    console.log('Mouse is at', mouse.x + ',' + mouse.y);
    return { type: 'div', text: 'Mouse: ' + mouse.x + ',' + mouse.y };
  }
});

// Using DataFetcher with children-as-function
const result2 = DataFetcher({
  mockData: [{ id: 1, name: 'Item 1' }],
  simulateState: 'success',
  children: ({ loading, data, error }) => {
    if (loading) return console.log('Loading...');
    if (error) return console.log('Error:', error);
    console.log('Data:', JSON.stringify(data));
  }
});`,
  },
];

export function getPolyfillsByCategory(category: string): Polyfill[] {
  return polyfills.filter(p => p.category === category);
}

export function getPolyfillById(id: string): Polyfill | undefined {
  return polyfills.find(p => p.id === id);
}
