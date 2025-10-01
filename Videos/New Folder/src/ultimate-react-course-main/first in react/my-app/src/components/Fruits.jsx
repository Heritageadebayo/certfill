import Fruit from "./Fruit";

export default function Fruits() {
  // const fruits = ["Apple", "Mango", "banana", "Orange", "pineapple"];
  const fruits = [
    { name: "apple", price: 10, emoji: "🍎", soldout: false },
    { name: "mango", price: 7, emoji: "🥭", soldout: false },
    { name: "banna", price: 2, emoji: "🍌", soldout: true },
    { name: "orange", price: 5, emoji: "🍊", soldout: false },
    { name: "pineapple", price: 8, emoji: "🍍", soldout: true },
  ];
  return (
    <div>
      {/* {fruits.map((fruit) => (
        <li key={fruits}>
          {fruit.emoji}
          {fruit.name}
          {fruit.price}
        </li>
      ))} */}
      {fruits.map((fruit) => (
        <Fruit
          key={fruit.name}
          name={fruit.name}
          emoji={fruit.emoji}
          price={fruit.price}
          soldout={fruit.soldout}
        />
      ))}
    </div>
  );
}
