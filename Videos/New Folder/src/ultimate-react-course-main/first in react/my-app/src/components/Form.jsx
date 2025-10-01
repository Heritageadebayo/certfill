import { useState } from "react";

export default function Form() {
  const [namE, setName] = useState({ firstName: "", lastName: "" });
  const handChange = (e) => {
    const { name, value } = e.target;
    setName({ ...namE, [name]: value });
    // console.log(handChange);
  };
  console.log(namE);
  function handleSumbit(e) {
    e.preventDefault();
  }
  return (
    <div>
      {namE.firstName}- {namE.lastName}
      <form>
        <input
          name="firstName"
          onChange={handChange}
          type="text"
          value={namE.firstName}
        ></input>
        <input
          name="lastName"
          onChange={handChange}
          type="text"
          value={namE.lastName}
        ></input>
      </form>
      <button onClick={handleSumbit}>add</button>
      {/* <form>
        <input
          onChange={(e) => setName({ ...namE, firstName: e.target.value })}
          type="text"
          value={namE.firstName}
        ></input>
        <input
          onChange={(e) => setName({ ...namE, lastName: e.target.value })}
          type="text"
          value={namE.lastName}
        ></input>
      </form> */}
    </div>
  );
}

// export default function Form() {
//   const [namE, setName] = useState({ firstName: "", lastName: "" });

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     // setName({ ...namE, [name]: value });
//     setName((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   console.log(namE);
//   return (
//     <div>
//       {namE.firstName} {namE.lastName}
//       <form>
//         <input
//           name="firstName"
//           onChange={handleChange}
//           type="text"
//           value={namE.firstName}
//         ></input>
//         <input
//           name="lastName"
//           onChange={handleChange}
//           type="text"
//           value={namE.lastName}
//         ></input>
//       </form>
//     </div>
//   );
// }
