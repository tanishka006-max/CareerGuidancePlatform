function CareerCard({ career }) {
  return (
    <div className="card">
      <h3>{career.name}</h3>
      <p>{career.description}</p>
    </div>
  );
}

export default CareerCard;
