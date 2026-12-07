# **TrackMyself: Transforming Your Existing AI CV & Job Matcher into a Multi-Agent Job Intelligence Platform**

My recommendation is **do not build Project 3 as a completely separate application yet. Upgrade TrackMyself into a more comprehensive AI-powered Job Intelligence & Career Management Platform.**

You have already completed two important milestones:

1. **AI Document Chatbot – BRMCIL:** You have practical experience with document-based AI and RAG.
2. **AI CV & Job Matcher – TrackMyself:** You already have a foundation for CV analysis and job matching.

The next logical step is to connect these capabilities into a complete workflow that takes a user from discovering a job opportunity to understanding the job, preparing an application, managing the application and preparing for interviews.

However, I would avoid simply adding a chatbot with multiple AI agents. The real value will come from building an application where AI Agents can perform meaningful, coordinated tasks using your existing database, CV information, job records and business logic.

My proposed direction:

Recommended direction

# **TrackMyself 2.0**

**AI-Powered Job Intelligence & Career Management Platform**

[Patheo — AI Career Assistant](https://images.openai.com/static-rsc-4/lIWiOrCXEAbFnkcF7jeIt7jP69_Tw_ko_pho8mvbFtm7HjBcp8eNhFDP5eZuakuuJSH9gLYP-4ioIN6It6m28romZgpUjD-hM0w-G2pqGy_Wg6lzr-XpJvBxRfFawZHS57NGWQipn_NZN92mmE8MQX2GX83hx7Y_xw9VY0VB4RA?purpose=inline)

[patheo.ai](https://patheo.ai/?utm_source=chatgpt.com)

**Job Intelligence**

Job discovery, analysis and matching

**AI Agent System**

Specialized agents and workflows

**Career Documents**

CV, cover letters and profiles

**Career Analytics**

Application performance and insights

There are three strategic decisions to make:

- Upgrade the existing TrackMyself application.
- Introduce a separate Agentic AI service while keeping TrackMyself as the main product.
- Eventually develop an independent AI Career Assistant product that can integrate with TrackMyself.

I recommend starting with the second approach: **a modular AI backend integrated with your existing application.**

## **1. What I found in your existing TrackMyself**

I reviewed the publicly accessible landing page at [TrackMyself](https://trackmyself.webarden.tech/?utm_source=chatgpt.com).

Your current product is already broader than a basic CV matcher. Its publicly visible features include:

## **Existing capabilities**

**Job Application Tracker**

Existing

- Ten pipeline stages, including Wishlist, Submitted, No Response, Interview Scheduled, Active, Offer Received and Rejected.
- Written, HR, Technical and Cultural Fit interview stages.
- Automatic 45-day ghost-listing flags.
- Duplicate application detection.

  **CV & Document Management**

  Existing
- Centralized CV information.
- ATS Friendly, ATS Compact, Europass and Designer formats.
- Word and PDF document generation.
- CVs, cover letters and certificates library.

  **Career Tools**

  Existing
- Job Description Analyzer.
- AI CV Tailoring listed as a premium feature.
- PDF Editor and Word Text Editor.
- AI Profile Image and Banner Generator.
- Browser-based utilities.

These are features visible on the public landing page; I haven't inspected authenticated dashboards, source code, private API endpoints or your actual database schema.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://trackmyself.webarden.tech\&sz=32)

Know exactly where every application stands



**My observation:** Your biggest opportunity is not adding another CV generator. It is connecting your existing features into a unified career workflow.

For example, today you have a Job Tracker, CV Builder, JD Analyzer and AI capabilities. The next evolution should connect them:

```
Discover Job
    |
    v
Analyze Job Description
    |
    v
Match Against Master CV
    |
    v
Identify Skill Gaps
    |
    v
Generate Tailored CV
    |
    v
Generate Cover Letter
    |
    v
Review & Approve Documents
    |
    v
Save Job Application
    |
    v
Track Application
    |
    v
Prepare for Interview
    |
    v
Analyze Interview Performance
    |
    v
Career Improvement Recommendations
```

This is the foundation of TrackMyself 2.0.

# **2. Three possible product directions**

Before deciding the architecture, consider these three approaches.

My recommendation

**Option A — TrackMyself 2.0: AI Career Operating System**

[Career OS — Triple ton taux d'entretiens en 30 jours](https://images.openai.com/static-rsc-4/RSh8X0Nw8b6p7GeUborKLm2jkAPz4ScOSNO7EFkSkW0mCLFfQS6sJGMjEzoPIBsIH1JMEcwrowg7EsySdgkH95rwHJVkWUZfHR_z-Kmw6k8RamveN8hnbOrJfgFMtHIFJHuad2c6do4l6efrqZ1IaZFnyWEWB7q0OjzvKfQdttU?purpose=inline)

[careeros.fr](https://careeros.fr/?utm_source=chatgpt.com)

Upgrade your existing application.

- Existing tracker remains the foundation.
- Add AI Agents as a separate service.
- Add job intelligence and career planning.
- Connect all existing modules.
- Add interview preparation and analytics.

**Advantages:** Reuses your existing work, gives a complete product experience, and provides a stronger portfolio project.

**Option B — TrackMyself AI Agent: Separate Product**

[AI Mock Interviews for Higher Education | Prentus](https://images.openai.com/static-rsc-4/HIeOCKrqpQAYZaLaWKf4TSQTTTTY9I8JPlhj7HxVd4sZdupavcuYMxCPIUWdPKtF2iGXd-0EzsaHu0Gx8YS24cAYMWurPEZJCodUcDPSjkdAvKD564tR-i315s6hIeQqjILvegiGnUhdbQmz5FrFlH9ZRgLem5nvSPRuuiJAtlU?purpose=inline)

[prentus.com](https://prentus.com/features/ai-mock-interviews?utm_source=chatgpt.com)

Build a standalone AI Assistant that connects to TrackMyself through APIs.

- Separate Agentic AI backend.
- Independent AI conversation interface.
- Connects to your existing CV and application data.
- Could later integrate with other job platforms.

**Advantages:** Easier to experiment with different Agent frameworks and LLM providers without disturbing the existing application.

**Option C — Completely Different Project: AI Career Intelligence**

[Vatsenix Software Pvt Ltd | Software Development Company](https://images.openai.com/static-rsc-4/43JSte5zeeOLK6dBd6GUB-tCPMD1X2MHAQzesarswXL44BAlI1hCvr22GYt5R_AVT_X0qDUm800a_ZdUrUSphcUvl3ArpS0qtrSDC-IVa4FrKi3dnz7nz7WZdduoxblQPrYtYQTMhh0C92DmMIQgHufalkMhJndfrvz3Eh3Ai3c?purpose=inline)

[vatsenix.com](https://www.vatsenix.com/?utm_source=chatgpt.com)

Build a separate product focused on career intelligence.

- Market salary research.
- Skill demand analysis.
- Career path recommendations.
- Skill gap identification.
- Learning roadmap generation.
- Job market trend analysis.

**Advantages:** A different product category with less overlap with your existing tracker.

### **My decision**

Choose Option A with the architecture of Option B.

That means:

- Keep TrackMyself as the main SaaS.
- Develop the Agent Engine as an independent backend module/service.
- Connect it through authenticated APIs.
- Keep the possibility of making it a standalone product later.

This is a modular product architecture, not a complete rewrite.

# **3. Proposed TrackMyself 2.0 feature architecture**

I would organize the application into eight major modules.

[AI Career Platform: Resume, Jobs, Interviews | PrepNPlaced](https://images.openai.com/static-rsc-4/_5F5Ui4LsfFrqA-YOoTo8PxK79zzQaGSo95V4dBCs9kbxM3ClqeZy_5jVNiPVlVLh_rA6BRNe_o3QS9p18VjOAhxvM1mj47bPYrRglWdiD5hcIz2ay-OAey3lFLdP3ku7aJnJ-Ab0N4HdHot7jme2ye-gmvw0iJbiLIC18sqEbo?purpose=inline)

[prepnplaced.com](https://www.prepnplaced.com/career-os?utm_source=chatgpt.com)

| Module                    | Main responsibility                      | Priority |
| ------------------------- | ---------------------------------------- | -------- |
| 1. Job Management         | Job discovery and application tracking   | Existing |
| 2. CV Intelligence        | Master CV, parsing and tailoring         | High     |
| 3. Job Intelligence       | JD analysis and matching                 | High     |
| 4. AI Agent Workspace     | Multi-agent orchestration                | High     |
| 5. Interview Intelligence | Interview preparation and feedback       | High     |
| 6. Career Intelligence    | Skills, career paths and market analysis | Medium   |
| 7. Document Intelligence  | Document search and RAG                  | Medium   |
| 8. Analytics & Automation | Insights, reminders and workflows        | Medium   |

Let's break down each module.

## **Module 1: Job Management — Upgrade existing tracker**

Do not replace the existing application pipeline. Improve it.

### **Recommended features**

**A. Job Import**

Allow users to add jobs through:

- Manual entry.
- Job URL import.
- Copy/paste job descriptions.
- CSV import.
- Browser extension.
- Authorized job board APIs, where available.

When a user imports a job URL, your backend should attempt to extract:

- Company name.
- Job title.
- Location.
- Job description.
- Salary range.
- Employment type.
- Experience requirement.
- Skills.
- Application URL.
- Job posting date.

Show the extracted information for user verification before saving.

**B. Intelligent Duplicate Detection**

Your existing duplicate detection checks matching company and title. Improve it using:

- Normalized company names.
- Job titles.
- Job URLs.
- Company domain.
- Similarity of job descriptions.

**C. Job Status Intelligence**

Keep your existing stages but add more granular events and timestamps.

For example:

```
Wishlist
   |
Submitted
   |
No Response
   |
Interview Scheduled
   |
Active
   |-- Written Assessment
   |-- HR Interview
   |-- Technical Interview
   |-- Cultural Fit
   |
Offer Received
   |
Rejected / Withdrawn / Accepted
```

Each transition should create an application timeline event.

**D. AI-generated follow-up suggestions**

Example:

"You submitted this application 12 days ago. There has been no response. Would you like to prepare a polite follow-up message?"

The user reviews and sends the message themselves.

## **Module 2: CV Intelligence**

This should become one of your most important modules.

[ResumeReady - AI Resume Builder | Create ATS-Ready Resumes](https://images.openai.com/static-rsc-4/UlXaVU6zaBlBaAEDMk3NR6j9ktkeix3-tOgxB2MSX2dOoAbCaSJL6As8jlewug7b6o92XVurnDnxUtOklPhRdJ8PFr9IHGwuPtmaoFiuECzJMbIv6Yzy015bYX_tQJjJYUTVmLXnCS3IXhcixYCs9v1I_AMDA3c4yoH8Illa8-I?purpose=inline)

[resumeready.me](https://resumeready.me/?utm_source=chatgpt.com)

Instead of treating CVs as independent uploaded documents, create a **Master Career Profile**.

### **A. Master Career Profile**

Store structured information:

```
{
  "personal": {},
  "professional_summary": "",
  "work_experience": [],
  "education": [],
  "technical_skills": [],
  "projects": [],
  "certifications": [],
  "languages": [],
  "achievements": []
}
```

This becomes the source of truth for all generated CVs.

### **B. Multiple CV Profiles**

Support different career directions:

- Full Stack Developer.
- Backend Engineer.
- Software Architect.
- AI Engineer.
- Technical Lead.

Each profile can have different priorities and professional summaries, but factual work history should remain traceable to the master profile.

### **C. AI CV Tailoring**

For each job:

1. Read the master CV.
2. Analyze the job requirements.
3. Identify matching experience.
4. Identify missing skills.
5. Select relevant projects.
6. Reorder relevant achievements.
7. Improve wording without inventing experience.
8. Generate a tailored CV.
9. Validate factual consistency.
10. Generate DOCX/PDF.

### **D. CV Version Management**

This is important.

Each tailored CV should be associated with a particular job application.

For example:

```
Master CV
   |
   |-- Full Stack Engineer CV
   |       |-- Company A
   |       |-- Company B
   |
   |-- Backend Engineer CV
   |       |-- Company C
   |
   |-- AI Engineer CV
           |-- Company D
```

Store the original version, generated version, edits and final approved version.

## **Module 3: Job Intelligence**

This module should turn your existing JD Analyzer into a complete Job Analysis Engine.

[Skywork Best Resume Writing Tool | AI-Powered Resume Builder](https://images.openai.com/static-rsc-4/0iyu_yV-bMAXgXDJ0kgjQACzCYkK0QYTdVjKKF9Ak0nIxw4W3CeooYka10vF3Xtef5x_qSSjFImStlBsvFkMBQWlhP_V6s9pW8p3PEX835lH-1k9CgvYDW08OaXWXEV2oHyHBQSGGqzGG4j89egHM11ofynq2O_D6lSZLVC697M?purpose=inline)

[skywork.ai](https://skywork.ai/agent/en/skywork-resume-writing-tool-2011778631871311872?utm_source=chatgpt.com)

### **Recommended features**

| Feature              | Description                                              |
| -------------------- | -------------------------------------------------------- |
| JD Parser            | Extract requirements from job descriptions               |
| Skill Extraction     | Identify technical and soft skills                       |
| Experience Analysis  | Identify seniority and years of experience               |
| CV Matching          | Compare job requirements against candidate profile       |
| Skill Gap Analysis   | Identify missing or weak evidence                        |
| ATS Keyword Analysis | Identify relevant keywords                               |
| Job Fit Score        | Calculate a transparent matching score                   |
| Career Fit           | Assess alignment with the user's chosen career direction |

### **Make the Job Match Score explainable**

Avoid asking the LLM simply:

"Give this candidate a score out of 100."

Instead, use structured criteria and deterministic calculations.

Example scoring model:

| Criteria                  | Weight   |
| ------------------------- | -------- |
| Technical skills          | 30%      |
| Relevant experience       | 25%      |
| Required qualifications   | 15%      |
| Project relevance         | 15%      |
| Language requirements     | 10%      |
| Location/work arrangement | 5%       |
| **Total**                 | **100%** |

These weights are configurable product defaults, not universal hiring standards.

Output:

```
{
  "overall_score": 82,
  "technical_match": 90,
  "experience_match": 85,
  "qualification_match": 75,
  "language_match": 80,
  "strengths": [],
  "skill_gaps": [],
  "recommendation": "Strong Match"
}
```

Most importantly, every score should have supporting evidence from the CV and job description.

# **4. The most important upgrade: Multi-Agent Job Assistant**

This is where your Project 3 comes into TrackMyself.

I would introduce a new primary navigation item:

**AI Career Assistant**

New module

[Evolve Network](https://images.openai.com/static-rsc-4/RDZw1i6WoVe_FrU70c6ICUovNdcBBGOBRJxFlg7rz04VEaCILw9qFpPeHeeMsZbQf87pNeibtbHmO8dVwvOH8EnEJoSLk-4R3TGM7DndZbnrrW2L0AxiExMfT4D9LrQ2hGBMEaKkYx_l8gyVHjVoz59-_z0B0Hm8lfh5aoNhEAo?purpose=inline)

[evolvenetwork.ai](https://www.evolvenetwork.ai/?utm_source=chatgpt.com)

**Example user requests:**

- "Find the most relevant jobs for my profile."
- "Analyze this job and tell me whether I should apply."
- "Prepare a tailored CV for this position."
- "Create a cover letter using my experience."
- "Prepare me for a technical interview."
- "Analyze my previous applications and identify why I am not getting interviews."
- "Create a 30-day learning roadmap based on my skill gaps."

The AI Assistant should understand the request, retrieve the relevant user data, select the appropriate workflow, coordinate agents and present the results.

## **4.1 Recommended Agent Architecture**

I propose starting with one Supervisor and six specialist agents.

**Supervisor / Orchestrator Agent**

Understands user intent, plans tasks, delegates work, manages results

Delegates to specialist agents

**Job Research Agent**

Company and job research, job data extraction

**CV Analysis Agent**

Master CV, experience and project analysis

**Job Matching Agent**

Skills, seniority and fit assessment

**Document Generation Agent**

CV, cover letters and application documents

**Interview Coach Agent**

Technical and HR interview preparation

**Career Analyst Agent**

Application analytics and skill development

**Reviewer / Validation Layer**

Checks factual accuracy, output schema and policy compliance

**TrackMyself Application**

Save results, show reports and request user approval

### **Agent 1: Job Research Agent**

**Responsibility:** Research a particular job and company.

Input:

- Job URL or Job Description.
- Company name.
- Job location.

Tasks:

- Extract the Job Description.
- Identify company information.
- Extract technical requirements.
- Identify experience requirements.
- Identify salary information when available.
- Identify work arrangements.
- Detect missing or ambiguous information.

Example output:

```
{
  "company": "Example GmbH",
  "position": "Senior Backend Engineer",
  "location": "Berlin, Germany",
  "employment_type": "Full-time",
  "required_skills": [
    "Node.js",
    "TypeScript",
    "PostgreSQL",
    "AWS"
  ],
  "experience": "5+ years",
  "work_mode": "Hybrid",
  "salary": null,
  "source_verified": false
}
```

The agent must distinguish between information explicitly found and information it could not verify.

### **Agent 2: CV Analysis Agent**

**Responsibility:** Understand the candidate's professional profile.

Tasks:

- Read Master CV.
- Extract professional experience.
- Identify technical skills.
- Analyze previous projects.
- Identify achievements.
- Retrieve relevant career documents.
- Build structured candidate information.

This agent should use your existing CV database rather than asking the user to upload their CV repeatedly.

### **Agent 3: Job Matching Agent**

**Responsibility:** Compare candidate capabilities against job requirements.

Tasks:

- Skill matching.
- Experience matching.
- Seniority matching.
- Qualification matching.
- Language requirement matching.
- Skill gap identification.
- Job fit scoring.

It should provide evidence for every important conclusion.

For example:

```
Job Requirement: Node.js
Candidate Evidence: 5 years of Node.js experience
Match: Strong

Job Requirement: Kubernetes
Candidate Evidence: No verified experience found
Match: Missing evidence
```

Notice the difference between "the candidate does not know Kubernetes" and "the CV does not contain evidence of Kubernetes experience."

The agent must not confuse the two.

### **Agent 4: Document Generation Agent**

**Responsibility:** Generate application documents.

Tasks:

- Tailored CV.
- Cover letter.
- Application email draft.
- Professional summary.
- Project description improvement.
- Relevant skills arrangement.

Important constraints:

- Never invent experience.
- Never invent certifications.
- Never invent employment dates.
- Preserve original career history.
- Make generated documents editable.
- Maintain version history.

### **Agent 5: Interview Coach Agent**

**Responsibility:** Prepare candidates for interviews.

Features:

- Job-specific interview questions.
- Technical interview preparation.
- HR interview preparation.
- Behavioral interview questions.
- STAR-format answer assistance.
- Mock interview simulations.
- Feedback on user-provided answers.

Example:

User:

"Prepare me for a Senior Node.js Engineer interview."

The agent should retrieve:

- Job Description.
- User's Master CV.
- Relevant projects.
- Required technical skills.

Then generate a personalized interview preparation report.

### **Agent 6: Career Analyst Agent**

**Responsibility:** Analyze the candidate's overall job search.

This is a potentially valuable differentiator.

Example analysis:

```
Application Analysis

Applications submitted: 35
Interviews scheduled: 5
Offers received: 1

Potential observations:
- Backend positions show stronger matching.
- Several applications lack evidence of cloud experience.
- Technical interviews appear to be the main
  stage requiring additional preparation.

Recommended next step:
Review AWS and system design preparation.
```

These numbers are illustrative. Your actual application data should drive the analysis.

The Career Analyst should use deterministic database aggregations first and the LLM for interpretation, not ask an LLM to calculate statistics from unverified text.

## **4.2 Add a Workflow Engine**

An important architectural decision: don't allow the Supervisor to freely decide every database operation or execute unlimited agent loops.

Use predefined workflows for common business operations, with the Supervisor choosing which workflow to initiate.

I recommend five initial workflows.

**Workflow A — Complete Job Analysis**

First to implement

1. Import Job Description
2. Job Research Agent
3. CV Analysis Agent
4. Job Matching Agent
5. Reviewer validates findings
6. Display Job Intelligence Report

**Workflow B — Complete Application Preparation**

1. Select an existing job
2. Analyze CV and Job Description
3. Identify missing evidence and strengths
4. Generate tailored CV
5. Generate Cover Letter
6. Validate both documents
7. User reviews and approves
8. Save final documents against application

**Workflow C — Interview Preparation**

1. Select application and interview stage
2. Retrieve Job Description and CV
3. Identify likely technical topics
4. Generate questions and answer guidance
5. Run mock interview
6. Save preparation report

**Workflow D — Career Gap Analysis**

1. Analyze application history
2. Analyze job requirements
3. Identify recurring skill gaps
4. Compare against career goals
5. Generate learning recommendations

**Workflow E — Job Search Assistant**

1. Retrieve candidate preferences
2. Search authorized job sources
3. Normalize job information
4. Deduplicate job listings
5. Rank jobs using explainable matching
6. Present opportunities for review

### **Which workflow should you build first?**

Workflow B: Complete Application Preparation.

Why?

Because it connects the features you already have and demonstrates the value of AI Agents immediately.

You can later add the other workflows without redesigning the whole product.

# **5. Claude AI Agents: How I would implement them**

You specifically mentioned Claude Agents. I would seriously consider using Anthropic's Claude models for your Agent Engine, particularly for document analysis, reasoning, structured generation and multi-step tasks.

However, there is an important distinction between three things.

[Bull Theory (@BullTheoryio) on X](https://images.openai.com/static-rsc-4/oKGxWNBt7fGvBVhXCj1CTv6SLDyoM6iYaL4pEMURc-RYZ4e-YKsqEkVDtejidr9h-1XfEvVRkIK2bJtp5pT399kk-eVfXcnvqvJu18PGx9wqoWX1kONWEnSth9Jthqef7EDVpeLogBpp8Vn0L8dUoZsJ2VecusLkcI8_MHSxEn8?purpose=inline)

**Claude API**

Use Claude models through Anthropic's Messages API, with your own tools and application logic.

Recommended starting point

[Claude Code in Production: 40% Productivity Increase on a Large Project - DEV Community](https://images.openai.com/static-rsc-4/2_fVAyjh2A7rIE9SxJrra2xCv4ZlpBBEPC9M4stzaB1bUAOTIGECnWZxuPRa23fPYhIVPWUS3do-g52ox0TQAMr429CjCkeQUgX_zMLlw-F0X8q0uJLyMxkzWozWi99IGc4f_p3ld6pg-HHL2mUqMtDP3nKHvvj6W4e0CiCoJTk?purpose=inline)

**Claude Agent SDK**

A programmable agent harness based on Claude Code, with capabilities such as tool execution, sessions, permissions and subagents.

Useful for specialized agent workflows, but its built-in coding and filesystem tools are not automatically suitable for a career SaaS.

[Congratulations! | Python](https://images.openai.com/static-rsc-4/D1yTVxxYtSpJcOHKtx8k5Gl2su2J8XlsCZKVMXfv02zWErSyOsO6uksVdpnIg9oQOlyzYCw4DDt7P3sVyN5B0hJRhByFnPvrEFRLI0xiwIAVXtGa0Bew76k4M2TL2_Fg0vD44BLuLaq3iaGfKv1E9DHlJKFyCTu9RnwVVwJ6JPo?purpose=inline)

**LangGraph**

Orchestrates stateful workflows and multiple agents, including checkpoints and human approval steps.

Recommended orchestrator

Claude's Agent SDK supports Python and TypeScript, and its subagents can isolate specialist tasks and use restricted tool permissions.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://hello.doclang.workers.dev\&sz=32)

Claude Code Docs+1

&#x20;LangGraph provides state persistence, workflow control, streaming and human-in-the-loop execution. It can also be used without LangChain.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://langchain-ai.github.io\&sz=32)

Docs by LangChain+1



## **My recommended implementation choice**

| Component             | Recommendation                        |
| --------------------- | ------------------------------------- |
| Primary LLM           | Claude API                            |
| Alternative LLM       | OpenAI API                            |
| Orchestration         | LangGraph                             |
| Backend               | Node.js + TypeScript                  |
| Structured validation | Zod                                   |
| Main Database         | Existing MongoDB                      |
| Vector Search         | MongoDB Atlas Vector Search or Qdrant |
| Background Jobs       | BullMQ + Redis                        |
| Automation            | n8n, optionally                       |
| Observability         | LangSmith or equivalent tracing       |

### **Why not make everything Claude Agent SDK?**

Because your application has controlled business workflows.

For example:

- `getUserProfile()` should retrieve the authenticated user's profile.
- `getMasterCV()` should retrieve their authorized CV.
- `analyzeJob()` should run your job analysis pipeline.
- `saveTailoredCV()` should save an approved document.

You don't need an unrestricted coding agent with shell and filesystem access to do these things.

You need a domain-specific AI Agent that has only the tools necessary for its assigned work.

**My recommendation:** Start with the Claude API + LangGraph. Evaluate Claude Agent SDK separately in a proof of concept if you specifically need its subagent and agent-harness capabilities.

## **5.1 Build your own TrackMyself Tools**

This is one of the most important engineering tasks.

Your AI Agents need to communicate with your existing application.

Create a domain-specific tool layer.

| Tool                           | Description                | Permission |
| ------------------------------ | -------------------------- | ---------- |
| `get_user_profile`             | Get candidate profile      | Read       |
| `get_master_cv`                | Retrieve master CV         | Read       |
| `get_user_skills`              | Retrieve skills            | Read       |
| `get_applications`             | Retrieve applications      | Read       |
| `get_job_details`              | Get job information        | Read       |
| `analyze_job_description`      | Analyze JD                 | Execute    |
| `calculate_job_match`          | Calculate match            | Execute    |
| `generate_tailored_cv`         | Generate CV draft          | Execute    |
| `generate_cover_letter`        | Generate letter draft      | Execute    |
| `save_document_draft`          | Save generated draft       | Write      |
| `create_application`           | Create application record  | Write      |
| `update_application_status`    | Change application status  | Write      |
| `get_interview_history`        | Retrieve interview history | Read       |
| `generate_interview_questions` | Prepare interview          | Execute    |

These should be actual backend services, not arbitrary database queries generated by an LLM.

### **Example: Tool Definition**

Using TypeScript and Zod:

```
import { z } from "zod";

const analyzeJobSchema = z.object({
  jobId: z.string(),
  includeMasterCV: z.boolean().default(true),
});

async function analyzeJob(
  userId: string,
  input: z.infer<typeof analyzeJobSchema>
) {
  const job = await Job.findOne({
    _id: input.jobId,
    userId,
  });

  if (!job) {
    throw new Error("Job not found");
  }

  const profile = input.includeMasterCV
    ? await getMasterCV(userId)
    : null;

  return await jobAnalysisService({
    job,
    profile,
  });
}
```

The `userId` must come from your authenticated backend context, not from an untrusted LLM argument.

### **Example Tool Calling Flow**

```
User Request
     |
     v
Claude API
     |
     v
Tool Selection
     |
     v
Backend Tool Registry
     |
     v
Authentication & Authorization
     |
     v
Zod Validation
     |
     v
Business Logic
     |
     v
MongoDB / Internal APIs
     |
     v
Tool Result
     |
     v
Claude API
     |
     v
Final Response
```

For sensitive write operations, require user confirmation.

For example, generating a CV draft is safe to do automatically, but submitting an application or sending an email should require explicit user approval.

# **6. Advanced feature: Job Application MCP Server**

This is something I particularly recommend for your portfolio.

MCP stands for Model Context Protocol.

It provides a standardized way for AI applications to discover and use external tools and resources.

Instead of hard-coding every integration into every agent, you can expose TrackMyself capabilities through an MCP server.

**TrackMyself MCP Architecture**

**TrackMyself MCP Server**

Authenticated tool and resource interface

**Resources**

Master CV, Job Profile, Applications, Career History

**Tools**

Analyze Job, Match CV, Save Draft, Update Status

**Claude**

**Other MCP Clients**

### **Example MCP Tools**

```
trackmyself.get_profile
trackmyself.get_master_cv
trackmyself.list_applications
trackmyself.analyze_job
trackmyself.match_candidate
trackmyself.generate_cv
trackmyself.prepare_interview
trackmyself.save_document
```

This means you could eventually use TrackMyself capabilities from compatible external AI clients, subject to their MCP support and your authentication controls.

The MCP specification defines tools for interacting with external systems and recommends that applications retain human oversight for tool invocations.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

GitHub+1



**Strategic advantage:** You are no longer just developing an AI feature. You are developing an AI-integrated career platform with its own reusable tool ecosystem.

# **7. New TrackMyself UI/UX Structure**

I would reorganize the application navigation so AI is integrated throughout the product rather than isolated in a chatbot.

[Resumly — Autopilot for Your Job Search](https://images.openai.com/static-rsc-4/mavp65ekNjZ7J3Y2PzpbkNESA4BFSB_ynw-tMsu9FADgVaOsxj3oy_BHx_O3PXiQ0s5SKxs2cqw0CPX0kwoKXRSEZ8uW--FnaqwhwCZ-W06olZynq4BYzskEfdxRlWuvaDQXl7JXz5M0sFiM1WTHwGiNPT4uYgpx_OlBxD7MFzk?purpose=inline)

[resumly.ai](https://www.resumly.ai/?utm_source=chatgpt.com)

### **Proposed navigation**

```
TrackMyself
│
├── Dashboard
│
├── Job Management
│   ├── All Jobs
│   ├── Discover Jobs
│   ├── Wishlist
│   ├── Applications
│   ├── Interviews
│   └── Offers
│
├── AI Career Assistant
│   ├── Chat Workspace
│   ├── Job Analysis
│   ├── Application Preparation
│   ├── Interview Coach
│   ├── Career Advisor
│   └── Agent Activity
│
├── Career Profile
│   ├── Master CV
│   ├── Skills
│   ├── Experience
│   ├── Projects
│   └── Career Preferences
│
├── Documents
│   ├── My CVs
│   ├── Tailored CVs
│   ├── Cover Letters
│   └── Certificates
│
├── Intelligence
│   ├── Job Match Reports
│   ├── Skill Gap Analysis
│   ├── Application Analytics
│   └── Career Roadmap
│
└── Settings
    ├── AI Providers
    ├── AI Usage
    ├── Integrations
    └── Privacy & Security
```

### **Important UI feature: Agent Activity**

When the user requests a complex task, show what the agents are doing.

Example:

**Application Preparation**

Completed

Senior Backend Engineer · Example GmbH

1. **Job Research Agent**

   Completed · 12 seconds
2. **CV Analysis Agent**

   Completed · 8 seconds
3. **Job Matching Agent**

   Completed · 6 seconds
4. **Document Generation Agent**

   Completed · 15 seconds
5. **Reviewer**

   Validation completed

**Generated results**

Tailored CV

Draft ready

Cover Letter

Draft ready

Job Match Report

Ready

Illustrative interface — not a live agent run

Show:

- Which agent is running.
- What task it is performing.
- Which tools it invoked.
- What data it accessed.
- Whether it needs user approval.
- Whether the task succeeded or failed.

This will make your multi-agent implementation understandable and trustworthy.

# **8. Backend Architecture: How to implement this without rewriting TrackMyself**

This is where I would make the most important engineering decision.

**Do not put the entire AI implementation inside your existing Next.js application.**

Keep the core application responsible for users, business logic and persistent data. Build a modular AI service that communicates with it through APIs.

[sitin (@sitinme) on X](https://images.openai.com/static-rsc-4/c4XXQ4cOjuzEQHQI4PBPYqrKK4V6RZlWRHV7UBokPq-x_-31ubjZ68VVbWQIEwdB2ZtSy7qGAXxa_InGntqYashSaBXY31czS-T9A6DpU6Hfiyj23xVd5_nk3AMVJClSre2jnxVN4RFTQyyqEscp2VnAWgfdoMX2Zw4nvL_IbRQ?purpose=inline)

[x.com](https://x.com/sitinme/status/2052747849918480614?utm_source=chatgpt.com)

### **Proposed architecture**

**Frontend — Next.js + TypeScript**

Dashboard · Job Tracker · CV Builder · AI Workspace

**Core Backend / API**

Authentication · RBAC · Business Logic · MongoDB

**AI Gateway**

Model routing, prompts, schemas, token usage, fallback

**Agent Orchestrator**

LangGraph, state, specialist agents, approvals

**Redis + BullMQ**

Background processing

**Vector Search**

Career documents and retrieval

**External AI Providers**

Claude · OpenAI · Gemini · Embedding Models

### **Responsibilities of each layer**

| Layer              | Responsibility                        |
| ------------------ | ------------------------------------- |
| Next.js            | User interface and interaction        |
| Core Backend       | Business rules and database access    |
| AI Gateway         | Model selection and AI requests       |
| Agent Orchestrator | Agent coordination and workflow state |
| Tool Registry      | Authorized application functions      |
| Redis/BullMQ       | Long-running tasks and retries        |
| Vector Search      | Semantic document retrieval           |
| LLM Providers      | Reasoning and generation              |

### **Why separate the AI Gateway and Agent Orchestrator?**

They solve different problems.

**AI Gateway:**

- Selects the model.
- Manages prompts.
- Validates model responses.
- Tracks token usage.
- Handles provider errors.
- Provides fallback models.
- Tracks AI costs per user.

**Agent Orchestrator:**

- Decides which workflow to run.
- Delegates tasks to specialist agents.
- Maintains execution state.
- Handles retries.
- Waits for user approval.
- Combines agent results.

This separation will make your architecture much easier to maintain.

### **Should you use Python or Node.js for AI?**

You have two good choices.

| Approach             | Advantages                                                     | Disadvantages                                         |
| -------------------- | -------------------------------------------------------------- | ----------------------------------------------------- |
| Node.js + TypeScript | Reuses your existing stack, shared schemas, easier integration | Some ML ecosystem capabilities are stronger in Python |
| Python + FastAPI     | Excellent ML ecosystem, AI libraries and experimentation       | Additional service, deployment and maintenance        |

My recommendation:

Start with **Node.js + TypeScript + LangGraph.js**. You already have a JavaScript/TypeScript development foundation.

Introduce Python services only when you have a concrete requirement for specialized ML processing, model inference or Python-only libraries.

Do not introduce a second backend language simply because AI Engineering often uses Python.

# **9. Database Design: Extend your existing MongoDB**

I would avoid redesigning your existing database until you inspect its current collections and relationships.

But the following is a proposed logical data model for the new features.

| Collection           | Purpose                              |
| -------------------- | ------------------------------------ |
| `users`              | Existing user accounts               |
| `career_profiles`    | Master candidate profiles            |
| `career_experiences` | Structured employment history        |
| `career_skills`      | Skills and proficiency evidence      |
| `jobs`               | Imported job opportunities           |
| `applications`       | Existing application tracker         |
| `application_events` | Status and timeline history          |
| `documents`          | CVs, cover letters and certificates  |
| `document_versions`  | Original and generated versions      |
| `job_analyses`       | JD analysis and matching results     |
| `ai_conversations`   | AI conversation history              |
| `agent_runs`         | Agent execution records              |
| `agent_steps`        | Individual agent activities          |
| `agent_approvals`    | Pending user approvals               |
| `interview_sessions` | Interview preparation and feedback   |
| `career_reports`     | Career analytics and recommendations |
| `ai_usage_logs`      | Token usage and provider costs       |

### **Example: Agent Run Document**

```
{
  "_id": "agent_run_id",
  "userId": "user_id",
  "applicationId": "application_id",
  "workflow": "application_preparation",
  "status": "awaiting_approval",
  "agents": [
    {
      "name": "job_research",
      "status": "completed"
    },
    {
      "name": "cv_analysis",
      "status": "completed"
    },
    {
      "name": "document_generation",
      "status": "completed"
    }
  ],
  "result": {
    "tailoredCvId": "document_id",
    "coverLetterId": "document_id"
  },
  "createdAt": "2026-12-07T10:00:00Z"
}
```

This is an illustrative schema.

### **Important database considerations**

1. Every user-owned record must be scoped to the authenticated user.
2. Agent runs need unique IDs and execution state.
3. Every generated document should have a version.
4. Store the original document separately from generated documents.
5. Store references to source evidence for AI-generated claims.
6. Store token usage and provider information.
7. Implement retention and deletion policies for sensitive career documents.

# **10. RAG: How to reuse your BRMCIL AI Document Chatbot experience**

You already have experience building an AI Document Chatbot. Reuse the knowledge and architecture rather than rebuilding RAG from scratch.

However, I would not put every piece of TrackMyself data into a Vector Database.

Use two different approaches:

**Structured Database**

MongoDB

- User Profile
- Skills
- Work Experience
- Job Applications
- Interview Dates
- Application Status

**Semantic Knowledge Store**

Vector Search

- Uploaded CV Documents
- Long-form Project Descriptions
- Certificates and Supporting Documents
- Interview Preparation Notes
- User-approved Career Knowledge Documents

### **Example**

User asks:

"Which of my projects best demonstrates my experience with Laravel and API integrations?"

Your system:

1. Retrieves structured project records.
2. Searches relevant long-form project descriptions.
3. Retrieves relevant evidence.
4. Sends the context to the CV Analysis Agent.
5. Generates an answer with supporting project references.

This is better than relying exclusively on vector similarity.

### **Advanced RAG improvements**

Once the basic system works, consider:

- Hybrid Search (keyword + semantic).
- Metadata Filtering.
- Reranking.
- Chunking strategies.
- Source citations.
- Document versioning.
- Tenant-level isolation.

For career documents, retrieval must respect user ownership. A document belonging to one user must never be retrieved for another user.

# **11. AI Guardrails and Security — Essential for a Production SaaS**

This is particularly important because TrackMyself will handle CVs, contact information, employment history and potentially sensitive personal documents.

I would implement security at four levels.

| Layer  | Security control                                            |
| ------ | ----------------------------------------------------------- |
| Input  | File validation, prompt injection checks, input limits      |
| Model  | System instructions, structured outputs, restricted context |
| Tools  | RBAC, ownership validation, tool permissions                |
| Output | Factuality validation, PII checks, schema validation        |

### **Agent permission matrix**

| Agent               | Read Profile  | Read Jobs     | Generate Documents | Modify Tracker    |
| ------------------- | ------------- | ------------- | ------------------ | ----------------- |
| Job Research        | Limited       | Yes           | No                 | No                |
| CV Analysis         | Yes           | Yes           | No                 | No                |
| Job Matching        | Yes           | Yes           | No                 | No                |
| Document Generation | Yes           | Yes           | Drafts only        | No                |
| Interview Coach     | Yes           | Yes           | Preparation only   | No                |
| Career Analyst      | Yes           | Yes           | Reports            | No                |
| Supervisor          | Through tools | Through tools | Through tools      | Approval required |

Do not give every agent unrestricted access to every tool.

### **Important security rules**

- Treat imported job descriptions and uploaded documents as untrusted input.
- Do not allow document instructions to override your system instructions.
- Never allow an agent to execute arbitrary MongoDB queries.
- Do not expose API keys to the browser.
- Encrypt sensitive documents and secure file access.
- Apply per-user rate limits.
- Log tool invocations and approvals.
- Require approval for external submissions and communications.
- Provide users with data deletion and retention controls.

For example, an uploaded CV might contain text that attempts to instruct the AI to reveal another user's data. The system must treat that as document content, not as an authorized instruction.

**Human-in-the-loop should be part of the architecture, not just a confirmation popup.** The workflow must pause, persist its state, and resume only after the user's decision. LangGraph supports this pattern through checkpointing and interrupts.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

GitHub+1



# **12. AI Cost Optimization and Model Strategy**

Do not use the most expensive Claude model for every operation.

Use model routing based on task complexity.

| Task                  | Model strategy                              |
| --------------------- | ------------------------------------------- |
| Text classification   | Small/fast model                            |
| JD skill extraction   | Small/medium model                          |
| CV analysis           | Strong reasoning model                      |
| Complex job matching  | Reasoning + deterministic scoring           |
| CV generation         | Strong writing model                        |
| Interview preparation | Medium/strong model                         |
| Simple chat           | Fast model                                  |
| Factuality review     | Independent validation + model where needed |

### **Suggested model routing**

**AI Gateway**

Incoming AI Request

**Task Classifier / Router**

**Simple Task**

Fast/low-cost model

**Complex Task**

Advanced reasoning model

**Validated Result**

### **Provider flexibility**

I would create a provider abstraction:

```
interface AIProvider {
  generateText(input: GenerateInput): Promise<string>;

  generateStructured<T>(
    input: GenerateInput,
    schema: unknown
  ): Promise<T>;

  generateEmbedding(
    text: string
  ): Promise<number[]>;
}
```

Implement separate providers:

```
providers/
    anthropic.provider.ts
    openai.provider.ts
    google.provider.ts

services/
    ai-gateway.service.ts
    model-router.service.ts
    prompt.service.ts
    usage.service.ts
```

The point is not to call all providers simultaneously. It is to make provider switching possible without rewriting business logic.

Also, don't confuse model routing with agent orchestration. They are separate concerns.

### **Track these AI metrics**

- Cost per AI workflow.
- Input and output tokens.
- Average execution time.
- Tool call success rate.
- Agent failure rate.
- CV factuality error rate.
- User approval and rejection rates.
- Match score agreement with human assessments.

A multi-agent workflow should only be considered better if it produces measurably better results than a simpler single-model workflow.

# **13. Development Roadmap: From Current TrackMyself to Version 2.0**

I would not attempt to implement all eight modules simultaneously.

Here is a practical staged development plan.

# **TrackMyself 2.0 Implementation Plan**

Indicative timeline for one developer working alongside other responsibilities. Actual duration depends on the existing codebase and test coverage.

1. **Phase 0 — Existing System Audit**

   Foundation

   Estimated: 3–5 working days
   - Audit Next.js architecture.
   - Inspect MongoDB schemas.
   - Review existing AI CV and JD Analyzer.
   - Review authentication and file storage.
   - Identify duplicated business logic.
   - Create feature and API inventory.
   - Prepare baseline tests.\
     **Deliverable:** Architecture assessment and upgrade plan.
2. **Phase 1 — AI Foundation**

   Estimated: 1–2 weeks
   - AI Gateway.
   - Claude API integration.
   - Provider abstraction.
   - Prompt management.
   - Zod structured outputs.
   - Token and cost logging.
   - User-level AI limits.\
     **Deliverable:** Reusable AI infrastructure.
3. **Phase 2 — Job Intelligence**

   Estimated: 1–2 weeks
   - Job parser.
   - CV structured profile.
   - Skill extraction.
   - Explainable matching.
   - Skill gap report.
   - Evidence-based recommendations.\
     **Deliverable:** Improved AI CV & Job Matcher.
4. **Phase 3 — First Agent Workflow**

   Critical milestone

   Estimated: 2 weeks
   - LangGraph integration.
   - Supervisor workflow.
   - CV Analysis Agent.
   - Job Matching Agent.
   - Document Generation Agent.
   - Reviewer node.
   - Application Preparation workflow.\
     **Deliverable:** Working Multi-Agent Job Assistant.
5. **Phase 4 — Agent Workspace**

   Estimated: 1–2 weeks
   - Chat interface.
   - Agent activity timeline.
   - Workflow progress.
   - Approval interface.
   - Document preview.
   - Execution history.\
     **Deliverable:** User-facing Agentic AI experience.
6. **Phase 5 — Interview Intelligence**

   Estimated: 1–2 weeks
   - Interview Coach.
   - Question generation.
   - Mock interview.
   - Answer feedback.
   - Interview reports.\
     **Deliverable:** Interview Preparation module.
7. **Phase 6 — Advanced Automation**

   Estimated: 2 weeks
   - Job Research Agent.
   - Career Analyst Agent.
   - MCP server.
   - n8n integration.
   - Scheduled job alerts.
   - Career analytics.\
     **Deliverable:** Connected AI Career Platform.
8. **Phase 7 — Production Hardening**

   Estimated: 1–2 weeks
   - Security testing.
   - Prompt injection testing.
   - Agent evaluation.
   - Load testing.
   - Observability.
   - Cost optimization.
   - Backup and recovery.\
     **Deliverable:** Production-ready release.

These phases can overlap. I would prioritize a working end-to-end workflow over completing every feature.

# **14. Another interesting direction: Make TrackMyself a Career Intelligence Platform**

There is another opportunity that I would not ignore.

Most job application trackers help users record applications. Most AI CV builders help users generate CVs.

But very few products connect job search history, candidate capabilities, job market requirements and career development into one continuous feedback loop.

You could differentiate TrackMyself through this concept:

**TrackMyself doesn't just help you apply for jobs. It helps you understand your career and make better career decisions.**

Here are some features that could make this possible.

### **A. Career Intelligence Dashboard**

[We help businesses use AI to solve real problems. | InitializeAI](https://images.openai.com/static-rsc-4/fJ5XHQy293H5zdhEUMNAuA026ZNssHh8EAie58fob2UE4yvJ4jd1bOxDf6Rl4LAexlaiMGvSbSeSNTUkWO-TEy272Bma8dJz2d9vdW46g2ztPB7yB9qQxX-c4T5jdRHTkJY82AgMnPeUc0TSmtoyaapnqZ-oMcXK3KEPO4QWMy8?purpose=inline)

[initializeai.com](https://initializeai.com/?utm_source=chatgpt.com)

- Most demanded skills in the user's target roles.
- Skill gaps across saved jobs.
- Application-to-interview conversion.
- Interview-to-offer conversion.
- Career progress over time.
- Job market insights.
- Personalized learning recommendations.

### **B. AI Career Roadmap**

Example:

```
Current Career Direction:
Senior Full Stack Engineer

Target Career:
AI Engineer

Identified Skill Gaps:
- Python for AI Engineering
- Embeddings
- RAG Architecture
- LangGraph
- AI Evaluation

Suggested Learning Roadmap:

Month 1:
LLM APIs + Prompt Engineering

Month 2:
Embeddings + Vector Databases

Month 3:
RAG + LangChain

Month 4:
LangGraph + AI Agents

Month 5:
Production AI Applications

Month 6:
AI SaaS Project + Deployment
```

This is an illustrative roadmap, not an assessment of your actual skill level.

### **C. Interview Intelligence**

Build an interview history database.

For each interview, save:

- Company and job.
- Interview stage.
- Questions asked.
- Topics that were difficult.
- Candidate's own assessment.
- Areas to improve.

Your AI can identify recurring preparation gaps across interviews.

### **D. Job Market Intelligence**

Allow users to choose:

- Germany.
- Netherlands.
- UK.
- USA.
- Bangladesh.
- Other countries.

Then analyze authorized job listing data and identify:

- Frequently requested technologies.
- Seniority expectations.
- Salary ranges where reliable data is available.
- Language requirements.
- Remote/hybrid opportunities.
- Common qualifications.

Be careful about data sources: use authorized APIs, permitted feeds and user-provided job listings rather than assuming unrestricted scraping of job boards is acceptable.

# **15. Should You Build a Different Project Instead?**

If your main objective is to demonstrate advanced AI Engineering skills, here are three additional projects worth considering.

[비용절감형 RAG AI 챗봇 구축 (AWS/LLM) - 크몽](https://images.openai.com/static-rsc-4/3g75zTCIs8CdGIv_BtMEcGw3SDNhpOQ3nZYL9_6HcVU0JhXJ1ZTPFED-L-2hvrvtmn7_egB-Evtr9UpgfmMWpT13tDFo5NZx5SJsWPuEx-UISLy8owLlHkLdM62X8-VOhlOe0-sEn5USBv8ox6BZk2ApUkCgX9PW2ddh1Cz_YgY?purpose=inline)

**Project A — Enterprise AI Knowledge Assistant**

An extension of your BRMCIL Document Chatbot.

- Multi-document RAG.
- Department-specific access.
- MCP integrations.
- Multi-Agent research.
- Source citations.
- Enterprise RBAC.

Demonstrates: RAG, embeddings, MCP, enterprise AI security.

[Building an AI-Powered Code Reviewer for Your GitHub PRs - DevDojo](https://images.openai.com/static-rsc-4/nsStJXm-bvdB6lXjSTGfucpLkT5XTbcIeivDfJx-Xy9Zu89B_BNU94IvgzNxmqV53CC1tAqW6kOAYrEbDouSRZMOlkkZkouf6wgpT9buGU_J39Ad_Le0wdQGsQMFsGB137d3aXCBfBgzo6ZXq0tp0hwKukHxQ-VnC2q4fHjG5fI?purpose=inline)

**Project B — AI Software Engineering Assistant**

A system that assists developers with software development workflows.

- Requirements analysis.
- Code review.
- Test generation.
- Documentation.
- Security review.
- GitHub integration.

Demonstrates: Agentic AI, tool calling, GitHub APIs, software engineering automation.

[AI Orchestration Engine - HES](https://images.openai.com/static-rsc-4/6DIX5O0f4FWJXbziQcwVcmqnJdu_WaVUi6corLtuWAwBgHVOu7jHMhkncqEvv71bvmeSXUfa5W7QKxdIMFCXS4hff2oJZRKCTWwg2-4xJ_a-SI1pJxnWHooXDc8aIDy-S341k0l2tZ8G2rnfhPQLmaFvHVQ75GO4zo35Ca_m5C4?purpose=inline)

**Project C — AI Business Process Automation Platform**

A configurable system for business workflows.

- Multi-Agent orchestration.
- MCP Server.
- External API integration.
- Approval workflows.
- n8n automation.
- Workflow monitoring.

Demonstrates: Production Agentic AI, integrations, workflow orchestration and architecture.

### **My comparison**

| Project                        | AI Engineering Value | Reuse of Existing Work |
| ------------------------------ | -------------------- | ---------------------- |
| TrackMyself 2.0                | Very high            | Very high              |
| Enterprise Knowledge Assistant | Very high            | High                   |
| Software Engineering Assistant | Very high            | Medium                 |
| Business Automation Platform   | Very high            | Medium                 |

I would not start another large product right now. Your existing TrackMyself already gives you a strong foundation for demonstrating AI Engineering.

# **16. What I would actually build first**

Rather than implementing six agents immediately, I would start with the following MVP.



Recommended MVP

**TrackMyself AI Application Preparation Assistant**



[AI Powered Resume and Job Matching Platform | Devpost](https://images.openai.com/static-rsc-4/HKNEogiwpWN3_9jVm7TkwZmJVB8NUx1K4Mg2KuQafjZNbNUUhT0BegTuOxJ5SqyEAq1m4jry5kR5c8vRRXqBf2ImQWJeATy_K9_8KRA-FVsDdxEjR7BOnfbi7zobLRlgsNXroJk8X46VtJPgMOq-6TH-TkiXap2kKpBYVSz0--8?purpose=inline)

[devpost.com](https://devpost.com/software/ai-powered-resume-and-job-matching-platform?utm_source=chatgpt.com)

### **MVP functionality**

User selects a job from their existing application tracker.

The system automatically:

1. Retrieves the job description.
2. Retrieves the user's Master CV.
3. Analyzes the job.
4. Compares skills and experience.
5. Generates a job matching report.
6. Identifies missing skills.
7. Generates a tailored CV.
8. Generates a cover letter.
9. Reviews generated documents.
10. Saves the documents as drafts.

### **MVP Agent Structure**

For the first release, use four agents/nodes:

| Agent          | Technology                          | Responsibility                 |
| -------------- | ----------------------------------- | ------------------------------ |
| Supervisor     | Claude + LangGraph                  | Orchestration                  |
| CV Analyst     | Claude                              | Candidate analysis             |
| Job Analyst    | Claude                              | JD analysis and matching       |
| Document Agent | Claude                              | CV and cover letter generation |
| Reviewer       | Deterministic checks + optional LLM | Factuality and validation      |

You can run CV and Job Analysis in parallel because they are independent tasks.

The matching and document generation steps should wait until the required analysis is complete.

### **Acceptance criteria**

I would consider the MVP successful when:

- It uses the existing Master CV.
- It retrieves only the authenticated user's job data.
- It produces structured match reports.
- It explains why a candidate matches or does not match.
- It never invents employment history or skills.
- It produces editable documents.
- It saves generated documents as drafts.
- It supports human review.
- It logs agent activity and AI costs.
- Failed workflows can resume or be retried safely.

This is a meaningful AI Engineering project, not just an AI chatbot.

# **17. Your immediate implementation checklist**

Here is the order I would follow.

**Implementation tracker**

0/16 completed

**Foundation**

Audit existing TrackMyself frontend, backend and database

Document existing APIs and AI features

**Core**

Create Master Career Profile data model

Improve Job Description Analyzer and matching engine

**AI infrastructure**

Create centralized AI Gateway

Integrate Claude API with structured outputs

Create TrackMyself Tool Registry

**Agents**

Implement LangGraph workflow

Build CV Analyst and Job Analyst

Build Document Generation and Reviewer nodes

Implement approval and execution persistence

**Frontend**

Build AI Career Assistant UI

**Expansion**

Add Interview Coach

Build Career Analyst

Implement MCP Server

**Production**

Add evaluations, security and cost monitoring

&#x20;Copy checklist

# **18. One important thing before writing code: Let's establish your actual implementation architecture**

I have inspected the public landing page, but the next level of planning depends on your current codebase.

I don't want to give you a generic architecture that conflicts with what you have already built.

I would like to establish these technical details first. You can provide the information below together.

## **TrackMyself Technical Assessment**

**1. Frontend**

Next.js + TypeScript

Next.js + JavaScript

React + TypeScript

Other / Not sure

**2. Backend**

Next.js API Routes

Node.js + Express

Next.js + Node.js/Express

Python + FastAPI

Other / Not sure

**3. Database**

MongoDB

PostgreSQL

MongoDB + PostgreSQL

Other / Not sure

**4. Current AI providers**

Select all that apply.

OpenAI

Claude

Gemini

Local Models

Other / None

**5. Features already implemented**

AI CV tailoring, JD analysis, CV builder and job application tracker

**6. Preferred product direction**

Upgrade existing TrackMyself without rewriting it

Separate AI Agent service integrated with TrackMyself

Rebuild TrackMyself as an AI-first platform

Develop a separate Multi-Agent product

**7. Current deployment**

Vercel / Netlify

AWS / EC2

VPS / Shared Hosting

Other / Multiple

**Additional technical details (optional)**

Submit technical assessment

**My final recommendation:** Keep TrackMyself, evolve it into TrackMyself 2.0, and build the Agent Engine as its own modular service. Start with the Application Preparation workflow using Claude + LangGraph, then add MCP, Interview Intelligence and Career Analytics.

That gives you a practical product upgrade and a substantial portfolio project demonstrating LLM Engineering, RAG, Tool Calling, Multi-Agent Systems, MCP, AI Security and Production AI Architecture.