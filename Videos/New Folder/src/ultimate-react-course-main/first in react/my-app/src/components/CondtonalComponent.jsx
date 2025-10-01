export default function ConditionalComponent() {
  const display = false;
  if (display) {
    return (
      <div>
        <h3> this is a Conditional Component</h3>
      </div>
    );
  } else {
    return (
      <div>
        <h3>code everyday!</h3>
      </div>
    );
  }
}
