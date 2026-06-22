const calculateResult = ({ marks, gradingSystem, unit }) => {
  const totalCats = marks.cats.reduce((sum, cat) => sum + cat.score, 0);
  const examScore = marks.exam.score;

  const total = totalCats + examScore;

  const maxScore =
    (unit.isPractical ? 70 : 30) + (unit.isPractical ? 30 : 70);

  const percentage = (total / maxScore) * 100;

  let grade = "";

  for (const band of gradingSystem.bands) {
    if (percentage >= band.min) {
      grade = band.grade;
      break;
    }
  }

  return {
    total,
    grade,
    percentage,
  };
};

module.exports = { calculateResult };