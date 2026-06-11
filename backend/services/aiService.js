// services/aiService.js

function generateCareerRecommendations(skills, interests, careers) {
  let recommendations = [];

  careers.forEach(career => {
    let skillMatch = career.skills.some(skill =>
      skills.includes(skill)
    );

    let interestMatch = interests.includes(career.category);

    if (skillMatch && interestMatch) {
      recommendations.push(career);
    }
  });

  return recommendations;
}

module.exports = { generateCareerRecommendations };
