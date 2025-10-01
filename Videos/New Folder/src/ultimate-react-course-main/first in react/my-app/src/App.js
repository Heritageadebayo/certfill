// import logo from './logo.svg';
import Hell0 from "./components/Hello";
import Fruits from "./components/Fruits";
import ConditionalComponent from "./components/CondtonalComponent";
import "./App.css";
import Counter from "./components/Counter";
import Form from "./components/Form";
function App() {
  const person = {
    name: "rob",
    message: "hi thee",
    emoji: "✋",
    seatNumbers: [1, 4, 7],
  };
  return (
    <div>
      {/* <Hell0 name="tob " message="....2" /> */}
      <Hell0 person={person} money="get rich" />
      <Fruits />
      <ConditionalComponent />
      <Counter />
      <Form />
    </div>
  );
}
export default App;
