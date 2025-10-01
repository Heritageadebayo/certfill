import { useState } from "react";

const Counter = () => {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);
  // const updatState = () => {
  // setCount((c) => c + step);
  // setCount((c) => c + 1);
  // setCount((c) => c + 1);
  // };
  const date = new Date("june 21 2024");
  date.setDate(date.getDate() + count);

  return (
    <div className="">
      <div>
        <button onClick={() => setStep((s) => s - 1)}>-</button>
        <span>step:{step}</span>
        <button onClick={() => setStep((s) => s + 1)}>+</button>
      </div>
      <div>
        <button onClick={() => setCount((c) => c - step)}>-</button>
        <span>count:{count}</span>
        {/* <button onClick={() => setCount((c) => c - step)}>+</button> */}
        <button onClick={() => setCount((c) => c - step)}>+</button>
      </div>

      <span>
        {count === 0
          ? "today"
          : count > 0
          ? `${count}days from today is`
          : `${Math.abs(count)} days ago was`}
      </span>
      <p>{date.toDateString()}</p>
    </div>
  );
};
// function Counters() {
//   return;
// }
export default Counter;
