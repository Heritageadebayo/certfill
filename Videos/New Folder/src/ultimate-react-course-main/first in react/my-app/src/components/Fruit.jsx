export default function Fruit({ name, price, emoji, soldout }) {
  return (
    //  {emoji} {name} {price}
    <div>
      <li>
        {" "}
        {emoji} {name} {price}
        {soldout ? "soldout" : ""}
      </li>
    </div>
  );
}
