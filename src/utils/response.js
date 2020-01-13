export function arrToStr(arr) {
  let str = "";
  for (let item of arr) {
    str += item + ",";
  }
  return str;
}

export function strToArr(str) {
  let arr = [];
  let splitArr = str.split(",");
  for (let item of splitArr) {
    item = item.trim();
    if (item !== "") {
      arr.push(item);
    }
  }
  return arr;
}

export function copyByTemp(model, target, addon) {
  let modelTemp = Object.assign({}, model);
  let temp = {};
  Object.keys(target).forEach(key => {
    if (modelTemp && modelTemp[key]) {
      temp[key] = modelTemp[key];
    }
    if (addon && addon[key]) {
      temp[key] = addon[key];
    }
  });
  return temp;
}