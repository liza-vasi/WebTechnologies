const name = prompt("Введите ваше имя:") || "Гость";
const ages = [150, 250, 800, 1200, 1800, 3200];

function findMax(numbers) {
    return Math.max(...numbers);
}

function filterAncient(numbers) {
    return numbers.filter(number => number > 1000);
}

function calculateSum(numbers) {
    let sum = 0;
    for (let number of numbers) {
        sum += number;
    }
    return sum;
}

const maxAge = findMax(ages);
const ancient = filterAncient(ages);
const average = calculateSum(ages) / ages.length;

let youngCount = 0;
for (let age of ages) {
    if (age <= 300) {
        youngCount++;
    }
}
const youngPercent = youngCount / ages.length * 100;

alert(`Здравствуйте, ${name}! Средний возраст – ${average.toFixed(1)} лет, ${ancient.length} артефакта – древние.`);
console.log("Доля молодых артефактов:", youngPercent.toFixed(1) + "%");
console.log("Количество молодых артефактов:", youngCount);
console.log("Самый старый артефакт:", maxAge, "лет");

if (maxAge > 3000) {
    console.log("Среди находок есть по-настоящему древние артефакты!");
}
