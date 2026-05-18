const fetch = require('node-fetch');
const Employee = require('../models/Employee');

// Helper: Call OpenRouter API
const callOpenRouter = async (prompt) => {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:3000',
      'X-Title': 'HR AI System',
    },
    body: JSON.stringify({
      model: 'openai/gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are an expert HR analyst AI. Analyze employee data and provide specific, actionable recommendations. Always respond in JSON format with keys: recommendation, reason, priority (High/Medium/Low), and actionItems (array of strings).',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'OpenRouter API error');
  }

  const data = await response.json();
  return data.choices[0].message.content;
};

// @desc    Get AI recommendation for a single employee
// @route   POST /api/ai/recommend
// @access  Private
const getRecommendation = async (req, res, next) => {
  try {
    const { employeeId } = req.body;

    if (!employeeId) {
      return res.status(400).json({ message: 'employeeId is required' });
    }

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const prompt = `
      Analyze this employee and provide a detailed HR recommendation:
      Name: ${employee.name}
      Department: ${employee.department}
      Skills: ${employee.skills.join(', ')}
      Performance Score: ${employee.performanceScore}/100
      Years of Experience: ${employee.experience}
      
      Based on this data:
      - If score >= 85: suggest promotion
      - If score 60-84: suggest specific training
      - If score < 60: suggest improvement plan
      - Also suggest any skill gaps based on their department
      
      Respond ONLY in valid JSON with keys: recommendation, reason, priority, actionItems
    `;

    const aiResponse = await callOpenRouter(prompt);

    let parsed;
    try {
      // Strip markdown code blocks if present
      const clean = aiResponse.replace(/```json|```/g, '').trim();
      parsed = JSON.parse(clean);
    } catch {
      parsed = { recommendation: aiResponse, reason: 'AI generated recommendation', priority: 'Medium', actionItems: [] };
    }

    res.json({
      employee: {
        id: employee._id,
        name: employee.name,
        department: employee.department,
        performanceScore: employee.performanceScore,
      },
      aiRecommendation: parsed,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Rank all employees using AI
// @route   GET /api/ai/rank
// @access  Private
const rankEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find().sort({ performanceScore: -1 });

    if (employees.length === 0) {
      return res.status(404).json({ message: 'No employees found to rank' });
    }

    const employeeList = employees.map((e, i) => ({
      rank: i + 1,
      name: e.name,
      department: e.department,
      performanceScore: e.performanceScore,
      experience: e.experience,
      skills: e.skills,
    }));

    const prompt = `
      Rank and evaluate these employees for overall organizational contribution:
      ${JSON.stringify(employeeList, null, 2)}
      
      For each employee give a brief evaluation. 
      Respond in JSON array format with objects having keys: rank, name, score, evaluation, badge (one of: "Top Performer", "Rising Star", "Needs Growth", "On Track")
    `;

    const aiResponse = await callOpenRouter(prompt);

    let ranked;
    try {
      const clean = aiResponse.replace(/```json|```/g, '').trim();
      ranked = JSON.parse(clean);
    } catch {
      ranked = employeeList.map((e) => ({ ...e, evaluation: 'See performance score', badge: 'On Track' }));
    }

    res.json({ totalEmployees: employees.length, rankings: ranked });
  } catch (error) {
    next(error);
  }
};

// @desc    Get training suggestions for an employee
// @route   POST /api/ai/training
// @access  Private
const getTrainingSuggestions = async (req, res, next) => {
  try {
    const { employeeId } = req.body;

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const prompt = `
      Suggest specific training programs for this employee:
      Name: ${employee.name}
      Department: ${employee.department}
      Current Skills: ${employee.skills.join(', ')}
      Performance Score: ${employee.performanceScore}/100
      Experience: ${employee.experience} years
      
      Respond in JSON with keys: 
      - suggestedCourses (array of {courseName, platform, duration, priority})
      - skillGaps (array of strings)
      - estimatedImpact (string describing expected improvement)
    `;

    const aiResponse = await callOpenRouter(prompt);

    let parsed;
    try {
      const clean = aiResponse.replace(/```json|```/g, '').trim();
      parsed = JSON.parse(clean);
    } catch {
      parsed = { suggestedCourses: [], skillGaps: [], estimatedImpact: aiResponse };
    }

    res.json({ employee: employee.name, trainingSuggestions: parsed });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRecommendation, rankEmployees, getTrainingSuggestions };
