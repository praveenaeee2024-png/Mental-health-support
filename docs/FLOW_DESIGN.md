# MindCare Pro - Conversation Flow Design Guide

## 🎯 Overview

Conversation flows are the core of MindCare Pro's therapeutic capabilities. This guide helps therapists and administrators design effective, structured therapeutic conversations.

## 📐 Flow Architecture

### Basic Structure

```javascript
{
  "id": "flow-001",
  "title": "Managing Workplace Anxiety",
  "description": "A guided conversation to help manage anxiety in work situations",
  "flowType": "anxiety",
  "steps": [...],
  "startingStepId": "intro",
  "therapistId": "therapist-123",
  "isPublic": false,
  "createdAt": "2026-04-08T12:00:00Z"
}
```

### Flow Types
- **anxiety** - For anxiety disorders and worry management
- **depression** - For mood-related support
- **stress** - For general stress management
- **grief** - For loss and bereavement support
- **general** - For general mental wellness

## 🔄 Step Types and Templates

### 1. Message Step (Welcome/Info)

Used to provide information or set context.

```javascript
{
  "id": "intro",
  "type": "message",
  "content": "Welcome to the anxiety management session. Let's work together to understand and manage your anxiety.",
  "options": [
    {
      "text": "I'm ready to begin",
      "nextStepId": "assessment",
      "action": "recordTimestamp"
    }
  ],
  "therapistNotes": "Set welcoming, supportive tone"
}
```

### 2. Question Step (Assessment)

Gather information through structured questions.

```javascript
{
  "id": "assessment",
  "type": "question",
  "content": "On a scale of 1-10, how intense is your anxiety right now?",
  "options": [
    {"text": "1-3 (Mild)", "nextStepId": "coping-mild", "action": "recordAnxietyLevel"},
    {"text": "4-6 (Moderate)", "nextStepId": "coping-moderate", "action": "recordAnxietyLevel"},
    {"text": "7-10 (Severe)", "nextStepId": "coping-severe", "action": "recordAnxietyLevel"}
  ],
  "therapistNotes": "Use validated anxiety scale"
}
```

### 3. Coping Strategy Step

Teach and guide therapeutic techniques.

```javascript
{
  "id": "coping-breath",
  "type": "coping_strategy",
  "content": "Try the 4-7-8 Breathing Technique:\n\n1. Breathe in for 4 counts\n2. Hold for 7 counts\n3. Exhale for 8 counts\n\nRepeat 4 times",
  "options": [
    {
      "text": "I've completed the exercise",
      "nextStepId": "reflection",
      "action": "recordCompletion"
    }
  ],
  "therapistNotes": "Popular grounding technique"
}
```

### 4. Prompt Step (Open Response)

Allow patient free-form input.

```javascript
{
  "id": "reflection",
  "type": "prompt",
  "content": "How do you feel after practicing that technique? Please describe your experience.",
  "options": [
    {
      "text": "Continue",
      "nextStepId": "insights",
      "action": "recordResponse"
    }
  ],
  "therapistNotes": "Listen actively to response"
}
```

## 🎨 Conversation Flow Examples

### Example 1: Anxiety Management Flow

```javascript
const anxietyFlow = {
  title: "Acute Anxiety Relief",
  flowType: "anxiety",
  steps: [
    {
      id: "welcome",
      type: "message",
      content: "I'm here to help you manage your anxiety right now. Let's start by understanding what you're experiencing.",
      options: [{text: "Ready", nextStepId: "trigger"}]
    },
    {
      id: "trigger",
      type: "question",
      content: "What triggered your anxiety?",
      options: [
        {text: "Work-related", nextStepId: "work-anxiety"},
        {text: "Social situation", nextStepId: "social-anxiety"},
        {text: "General worry", nextStepId: "general-anxiety"}
      ]
    },
    {
      id: "work-anxiety",
      type: "coping_strategy",
      content: "For work anxiety, try: 1) Step away from your desk briefly 2) Practice deep breathing 3) Focus on one task at a time",
      options: [{text: "Got it", nextStepId: "check-in"}]
    },
    {
      id: "check-in",
      type: "question",
      content: "Are you feeling somewhat better now?",
      options: [
        {text: "Yes", nextStepId: "closure"},
        {text: "Still struggling", nextStepId: "advanced-technique"}
      ]
    },
    {
      id: "closure",
      type: "message",
      content: "Great! Remember, you have the tools to manage this. Session complete.",
      options: [{text: "End session", nextStepId: null}]
    }
  ],
  startingStepId: "welcome"
}
```

### Example 2: Depression Support Flow

```javascript
const depressionFlow = {
  title: "Managing Low Mood",
  flowType: "depression",
  steps: [
    {
      id: "mood-check",
      type: "question",
      content: "How would you describe your mood today?",
      options: [
        {text: "Empty/Numb", nextStepId: "engagement-activities"},
        {text: "Sad/Hopeless", nextStepId: "coping-skills"},
        {text: "Fatigued/Low Energy", nextStepId: "activity-boost"}
      ]
    },
    {
      id: "engagement-activities",
      type: "message",
      content: "When feeling emotionally numb, gentle engagement is key. Even small activities can help reconnect with feeling.",
      options: [{text: "Continue", nextStepId: "activity-prompt"}]
    },
    {
      id: "activity-boost",
      type: "coping_strategy",
      content: "Try a 10-minute walk or light stretching. Physical movement helps boost mood naturally.",
      options: [{text: "I'll try it", nextStepId: "support-check"}]
    }
  ],
  startingStepId: "mood-check"
}
```

## 🏗️ Design Best Practices

### 1. **Clarity and Simplicity**
- Use clear, jargon-free language
- Keep messages concise
- One idea per step

### 2. **Evidence-Based Content**
- Ground techniques in psychological research
- Reference validated therapeutic approaches
- Include citations when appropriate

```javascript
{
  id: "grounding-technique",
  type: "coping_strategy",
  content: "5-4-3-2-1 Grounding (NICE recommended for anxiety)...",
  therapistNotes: "Based on NICE Guidelines for anxiety management"
}
```

### 3. **Branching Logic**
- Personalize based on patient responses
- Provide multiple pathways
- Avoid dead ends

```javascript
{
  id: "preference",
  type: "question",
  content: "Do you prefer cognitive or somatic techniques?",
  options: [
    {text: "Cognitive (Thinking exercises)", nextStepId: "cognitive-techniques"},
    {text: "Somatic (Body-based)", nextStepId: "body-techniques"},
    {text: "Not sure", nextStepId: "hybrid-approach"}
  ]
}
```

### 4. **Safety and Crisis Management**
- Include escalation paths for serious issues
- Have crisis resources ready
- Know limitations

```javascript
{
  id: "safety-check",
  type: "question",
  content: "Are you safe right now?",
  options: [
    {text: "Yes", nextStepId: "continue-session"},
    {text: "No / I need immediate help", nextStepId: "crisis-resources"}
  ]
},
{
  id: "crisis-resources",
  type: "message",
  content: "If you're in crisis:\n- Call 988 (Suicide & Crisis Lifeline)\n- Text HOME to 741741 (Crisis Text Line)\n- Go to nearest emergency room",
  options: [{text: "I need immediate help", nextStepId: null}]
}
```

### 5. **Accessibility**
- Screen reader compatible
- Color-independent information
- Plain language
- Mobile responsive

## 🎬 Common Flow Patterns

### Pattern 1: Assessment → Intervention → Evaluation

```javascript
steps: [
  {id: "assess", ...},      // Understand the issue
  {id: "intervene", ...},   // Apply technique
  {id: "evaluate", ...}     // Check effectiveness
]
```

### Pattern 2: Education → Practice → Reflection

```javascript
steps: [
  {id: "teach", ...},       // Explain concept
  {id: "practice", ...},    // Guide user through
  {id: "reflect", ...}      // Process experience
]
```

### Pattern 3: Normalize → Validate → Empower

```javascript
steps: [
  {id: "normalize", ...},   // "This is common"
  {id: "validate", ...},    // "Your feelings matter"
  {id: "empower", ...}      // "Here's what you can do"
]
```

## 📊 Metrics and Outcomes

Track flow effectiveness:

```javascript
{
  flowId: "flow-001",
  metrics: {
    completionRate: 0.85,
    averageMoodImprovement: 1.5,
    userSatisfaction: 4.2,
    sessionDuration: 1200000, // milliseconds
    patientFeedback: "Helpful and clear"
  }
}
```

## 🔒 Therapeutic Safety Considerations

### Trigger Warnings
```javascript
{
  id: "sensitive-content",
  type: "message",
  content: "⚠️ Trigger Warning: This session discusses loss and grief. Are you in a safe space?",
  options: [...]
}
```

### Informed Consent
```javascript
{
  id: "consent",
  type: "message",
  content: "This session is for support only and not a replacement for professional therapy...",
  options: [{text: "I understand and consent", nextStepId: "main-content"}]
}
```

## ✅ Validation Checklist

Before publishing a flow:

- [ ] Clinically accurate information
- [ ] Clear, accessible language
- [ ] Proper branching logic
- [ ] Crisis resources included
- [ ] Mobile responsive
- [ ] Accessibility compliant
- [ ] User-tested with feedback
- [ ] Therapist reviewed
- [ ] Disclaimers included
- [ ] Metrics tracking set up

## 🔄 Flow Versioning

```javascript
{
  flowId: "flow-001",
  versions: [
    {
      version: 1.0,
      createdAt: "2026-01-01",
      changes: "Initial creation"
    },
    {
      version: 1.1,
      createdAt: "2026-02-15",
      changes: "Added crisis resources, improved language clarity"
    }
  ]
}
```

## 📝 Documentation Template

```javascript
const flowTemplate = {
  title: "[Clear Title]",
  description: "[One paragraph overview]",
  flowType: "[anxiety/depression/stress/grief/general]",
  targetAudience: "[Who is this for?]",
  objectives: ["Objective 1", "Objective 2"],
  theoreticalBasis: "[Supporting research]",
  estimatedDuration: "[5-10 minutes]",
  disclaimer: "[Appropriate medical disclaimer]",
  crisis: "[Crisis escalation info]",
  therapistNotes: "[Guidance for therapists]"
}
```

---

For API implementation details, see [API.md](API.md)
