import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);
  const [increamentBy, setIncreamentBy] = useState(1);
  function handleCick() {
    setCount(count + increamentBy);
  }
  function decreament() {
    setCount(count - 1);
  }
  function IncreaseIncreament() {
    setIncreamentBy(increamentBy + 1);
  }
  function decreaseIncreament() {
    setIncreamentBy(increamentBy - 1);
  }
  return (
    <div>
      <h1>Count value is:{count}</h1>
      <button onClick={handleCick}>increament</button>
      <button onClick={decreament}>decrement</button>
      <h1>we are increamenting by :{increamentBy}</h1>
      <button onClick={IncreaseIncreament}> Increase increment</button>
      <button onClick={decreaseIncreament}> DEcrease increment</button>
    </div>
  );
}
