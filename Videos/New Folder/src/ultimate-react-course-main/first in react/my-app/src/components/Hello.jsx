function Hell0({ person, money }) {
  return (
    <div>
      <h1>
        {person.message}
        {person.emoji}
        {person.name}
        {person.seatNumbers}
      </h1>
      <span>{money} </span>
    </div>
  );
}
export default Hell0;
