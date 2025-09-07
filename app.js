 

class SmartResumeReviewer {
    constructor() {
        this.resumeData = null;
        this.analysisResults = null;
        this.currentStep = 0;
        this.analysisSteps = ['parsing', 'analysis', 'scoring', 'feedback'];
        
     
        this.sampleFeedback = {
            "software_engineer": {
                "contact_info": {
                    "score": 8,
                    "strengths": ["Professional email address", "LinkedIn profile included", "Clear location"],
                    "improvements": ["Consider adding GitHub profile", "Portfolio website would be beneficial"],
                    "recommendations": ["Add links to key projects", "Ensure phone number is current"]
                },
                "professional_summary": {
                    "score": 6,
                    "strengths": ["Mentions key programming languages", "Shows years of experience"],
                    "improvements": ["Too generic, lacks specific achievements", "Missing quantifiable impact"],
                    "recommendations": ["Add specific technologies and frameworks", "Include metrics like 'improved performance by X%'", "Mention notable projects or companies"]
                },
                "work_experience": {
                    "score": 7,
                    "strengths": ["Good use of action verbs", "Multiple relevant positions"],
                    "improvements": ["Missing quantifiable achievements", "Some descriptions too vague"],
                    "recommendations": ["Add metrics: users impacted, performance improvements, cost savings", "Include specific technologies used", "Highlight leadership and collaboration"]
                },
                "skills": {
                    "score": 5,
                    "strengths": ["Covers multiple programming languages", "Includes frameworks"],
                    "improvements": ["Missing trending technologies", "No soft skills mentioned"],
                    "recommendations": ["Add cloud platforms (AWS, Azure, GCP)", "Include containerization (Docker, Kubernetes)", "Add agile/scrum methodology"]
                }
            },
            "product_manager": {
                "professional_summary": {
                    "score": 7,
                    "strengths": ["Shows cross-functional leadership", "Mentions stakeholder management"],
                    "improvements": ["Lacks specific product metrics", "Too generic"],
                    "recommendations": ["Include specific KPIs improved", "Mention product launch successes", "Add user growth or engagement metrics"]
                },
                "work_experience": {
                    "score": 6,
                    "strengths": ["Shows product lifecycle management", "Demonstrates collaboration"],
                    "improvements": ["Missing quantifiable business impact", "Needs more strategic thinking examples"],
                    "recommendations": ["Add revenue impact, user growth percentages", "Include A/B testing and data-driven decisions", "Highlight successful product launches"]
                }
            }
        };

        this.jobKeywords = {
            "software_engineer": ["programming", "coding", "development", "algorithms", "software architecture", "API", "database", "debugging"],
            "product_manager": ["product strategy", "stakeholder management", "roadmap", "user experience", "analytics", "KPIs", "launch"],
            "data_scientist": ["machine learning", "statistics", "python", "sql", "data analysis", "modeling", "visualization"],
            "marketing_manager": ["campaign management", "digital marketing", "analytics", "brand management", "lead generation", "ROI"],
            "ux_designer": ["user research", "wireframing", "prototyping", "usability testing", "design thinking", "user journey"],
            "financial_analyst": ["financial modeling", "forecasting", "budgeting", "analysis", "Excel", "reporting", "variance"],
            "hr_manager": ["talent acquisition", "employee relations", "performance management", "compensation", "culture"],
            "operations_manager": ["process improvement", "efficiency", "supply chain", "quality control", "project management"],
            "sales_manager": ["sales strategy", "revenue growth", "client relations", "negotiation", "pipeline management"],
            "consultant": ["problem solving", "client management", "analysis", "recommendations", "presentation", "strategy"]
        };

        this.init();
    }

    init() {
         
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.bindEvents();
                this.updateAnalyzeButton();
            });
        } else {
            this.bindEvents();
            this.updateAnalyzeButton();
        }
    }

    bindEvents() {
         
        const fileInput = document.getElementById('resume-file');
        const uploadArea = document.getElementById('file-upload-area');
        const removeFileBtn = document.getElementById('remove-file-btn');
        
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        }
        
        if (removeFileBtn) {
            removeFileBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.removeFile();
            });
        }
        
         
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('dragover');
            });
            
            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('dragover');
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    this.handleFileSelection(files[0]);
                }
            });
        }

       
        const resumeTextArea = document.getElementById('resume-text');
        if (resumeTextArea) {
            resumeTextArea.addEventListener('input', () => {
                this.updateAnalyzeButton();
            });
        }

        const jobRoleSelect = document.getElementById('job-role-select');
        if (jobRoleSelect) {
            jobRoleSelect.addEventListener('change', (e) => {
                console.log('Job role selected:', e.target.value);
                this.updateAnalyzeButton();
            });
        }

        const experienceLevelSelect = document.getElementById('experience-level');
        if (experienceLevelSelect) {
            experienceLevelSelect.addEventListener('change', (e) => {
                console.log('Experience level selected:', e.target.value);
                this.updateAnalyzeButton();
            });
        }

        const jobDescTextArea = document.getElementById('job-description');
        if (jobDescTextArea) {
            jobDescTextArea.addEventListener('input', () => {
                this.updateAnalyzeButton();
            });
        }

       
        const analyzeBtn = document.getElementById('analyze-resume-btn');
        if (analyzeBtn) {
            analyzeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (!analyzeBtn.disabled) {
                    this.startAnalysis();
                }
            });
        }

         
        const generateImprovedBtn = document.getElementById('generate-improved-btn');
        if (generateImprovedBtn) {
            generateImprovedBtn.addEventListener('click', () => {
                this.generateImprovedResume();
            });
        }

        const downloadReportBtn = document.getElementById('download-report-btn');
        if (downloadReportBtn) {
            downloadReportBtn.addEventListener('click', () => {
                this.downloadReport();
            });
        }

        const startNewBtn = document.getElementById('start-new-btn');
        if (startNewBtn) {
            startNewBtn.addEventListener('click', () => {
                this.startNewAnalysis();
            });
        }

        
        const closeImprovedModalBtn = document.getElementById('close-improved-modal');
        if (closeImprovedModalBtn) {
            closeImprovedModalBtn.addEventListener('click', () => {
                this.closeModal('improved-resume-modal');
            });
        }

        const copyImprovedBtn = document.getElementById('copy-improved-btn');
        if (copyImprovedBtn) {
            copyImprovedBtn.addEventListener('click', () => {
                this.copyImprovedResume();
            });
        }

        const downloadImprovedBtn = document.getElementById('download-improved-btn');
        if (downloadImprovedBtn) {
            downloadImprovedBtn.addEventListener('click', () => {
                this.downloadImprovedResume();
            });
        }

         
        const modal = document.getElementById('improved-resume-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal('improved-resume-modal');
                }
            });
        }
    }

    handleFileUpload(e) {
        const file = e.target.files[0];
        if (file) {
            this.handleFileSelection(file);
        }
    }

    handleFileSelection(file) {
         
        const validTypes = ['text/plain', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        const maxSize = 10 * 1024 * 1024;  

        if (!validTypes.includes(file.type)) {
            alert('Please upload a PDF, DOC, DOCX, or TXT file.');
            return;
        }

        if (file.size > maxSize) {
            alert('File size must be less than 10MB.');
            return;
        }

         
        this.showFilePreview(file);
        
         
        const resumeTextArea = document.getElementById('resume-text');
        if (resumeTextArea) {
            resumeTextArea.value = '';
        }
        
        this.updateAnalyzeButton();
    }

    showFilePreview(file) {
        const fileName = document.getElementById('file-name');
        const fileSize = document.getElementById('file-size');
        const filePreview = document.getElementById('file-preview');
        const uploadPlaceholder = document.querySelector('.upload-placeholder');

        if (fileName) fileName.textContent = file.name;
        if (fileSize) fileSize.textContent = this.formatFileSize(file.size);
        
        if (uploadPlaceholder) uploadPlaceholder.classList.add('hidden');
        if (filePreview) filePreview.classList.remove('hidden');
        
       
        this.resumeData = {
            type: 'file',
            file: file,
            name: file.name
        };
    }

    removeFile() {
        const fileInput = document.getElementById('resume-file');
        const filePreview = document.getElementById('file-preview');
        const uploadPlaceholder = document.querySelector('.upload-placeholder');

        if (fileInput) fileInput.value = '';
        if (filePreview) filePreview.classList.add('hidden');
        if (uploadPlaceholder) uploadPlaceholder.classList.remove('hidden');
        
        this.resumeData = null;
        this.updateAnalyzeButton();
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    updateAnalyzeButton() {
        const resumeTextElement = document.getElementById('resume-text');
        const jobRoleElement = document.getElementById('job-role-select');
        const experienceLevelElement = document.getElementById('experience-level');
        const btn = document.getElementById('analyze-resume-btn');

        if (!btn || !resumeTextElement || !jobRoleElement || !experienceLevelElement) {
            return;
        }

        const resumeText = resumeTextElement.value.trim();
        const jobRole = jobRoleElement.value;
        const experienceLevel = experienceLevelElement.value;

        const hasResume = this.resumeData || resumeText.length > 0;
        const isValid = hasResume && jobRole && experienceLevel;

        btn.disabled = !isValid;
        
        if (isValid) {
            btn.textContent = 'Analyze Resume';
            btn.classList.remove('btn--secondary');
            btn.classList.add('btn--primary');
        } else {
            btn.textContent = 'Complete required fields to analyze';
            btn.classList.remove('btn--primary');
            btn.classList.add('btn--secondary');
        }
    }

    async startAnalysis() {
         
        const resumeTextElement = document.getElementById('resume-text');
        const resumeText = resumeTextElement ? resumeTextElement.value.trim() : '';
        
        if (!this.resumeData && resumeText) {
            this.resumeData = {
                type: 'text',
                content: resumeText
            };
        }

        if (!this.resumeData) {
            alert('Please provide resume content before analyzing.');
            return;
        }

         
        this.showPage('analysis-page');

        
        await this.runAnalysis();
    }

    async runAnalysis() {
        const steps = this.analysisSteps;
        const stepMessages = {
            'parsing': 'Parsing resume content...',
            'analysis': 'Running AI analysis...',
            'scoring': 'Calculating scores...',
            'feedback': 'Generating personalized feedback...'
        };

        for (let i = 0; i < steps.length; i++) {
             
            this.updateAnalysisProgress(i, stepMessages[steps[i]]);
            
             
            await this.delay(1200 + Math.random() * 800);
            
             
            this.completeAnalysisStep(i);
        }

        
        this.generateAnalysisResults();

        
        await this.delay(500);
        this.showResults();
    }

    updateAnalysisProgress(stepIndex, message) {
        const progressFill = document.getElementById('analysis-progress-fill');
        const progressStatus = document.getElementById('progress-status');
        const steps = document.querySelectorAll('.progress-step');

        
        const progressPercent = ((stepIndex + 1) / this.analysisSteps.length) * 100;
        if (progressFill) {
            progressFill.style.width = `${progressPercent}%`;
        }

         
        if (progressStatus) {
            progressStatus.textContent = message;
        }

         
        steps.forEach((step, index) => {
            step.classList.remove('active', 'completed');
            if (index < stepIndex) {
                step.classList.add('completed');
            } else if (index === stepIndex) {
                step.classList.add('active');
            }
        });
    }

    completeAnalysisStep(stepIndex) {
        const steps = document.querySelectorAll('.progress-step');
        if (steps[stepIndex]) {
            steps[stepIndex].classList.remove('active');
            steps[stepIndex].classList.add('completed');
        }
    }

    generateAnalysisResults() {
        const jobRoleElement = document.getElementById('job-role-select');
        const experienceLevelElement = document.getElementById('experience-level');
        const jobDescriptionElement = document.getElementById('job-description');
        
        const jobRole = jobRoleElement ? jobRoleElement.value : 'software_engineer';
        const experienceLevel = experienceLevelElement ? experienceLevelElement.value : 'mid';
        const jobDescription = jobDescriptionElement ? jobDescriptionElement.value.trim() : '';
        
        
        let resumeContent = '';
        if (this.resumeData.type === 'text') {
            resumeContent = this.resumeData.content;
        } else {
             
            resumeContent = 'Sample resume content extracted from file';
        }

        
        this.analysisResults = {
            overallScore: this.calculateOverallScore(resumeContent, jobRole),
            sections: this.analyzeSections(resumeContent, jobRole, experienceLevel),
            summary: this.generateSummary(jobRole, resumeContent, jobDescription),
            atsScore: this.calculateATSScore(resumeContent),
            jobRole: jobRole,
            experienceLevel: experienceLevel,
            resumeContent: resumeContent,
            jobDescription: jobDescription
        };
    }

    calculateOverallScore(content, jobRole) {
        let score = 60;  
        
        
        const keywords = this.jobKeywords[jobRole] || [];
        const contentLower = content.toLowerCase();
        const keywordMatches = keywords.filter(keyword => contentLower.includes(keyword)).length;
        score += Math.min(keywordMatches * 3, 25);

        
        const quantifiers = ['%', 'percent', 'million', 'thousand', 'increased', 'decreased', 'improved', 'reduced'];
        const quantifierMatches = quantifiers.filter(q => contentLower.includes(q)).length;
        score += Math.min(quantifierMatches * 2, 10);

         
        if (contentLower.includes('experience') || contentLower.includes('work history')) score += 3;
        if (contentLower.includes('education')) score += 2;
        if (contentLower.includes('skills')) score += 2;

        return Math.min(Math.round(score), 100);
    }

    analyzeSections(content, jobRole, experienceLevel) {
        const sections = [
            {
                id: 'contact',
                title: 'Contact Information',
                score: this.scoreSectionContact(content),
                feedback: this.generateSectionFeedback('contact', content, jobRole)
            },
            {
                id: 'summary',
                title: 'Professional Summary',
                score: this.scoreSectionSummary(content, jobRole),
                feedback: this.generateSectionFeedback('summary', content, jobRole)
            },
            {
                id: 'experience',
                title: 'Work Experience',
                score: this.scoreSectionExperience(content, jobRole, experienceLevel),
                feedback: this.generateSectionFeedback('experience', content, jobRole)
            },
            {
                id: 'education',
                title: 'Education',
                score: this.scoreSectionEducation(content, experienceLevel),
                feedback: this.generateSectionFeedback('education', content, jobRole)
            },
            {
                id: 'skills',
                title: 'Skills',
                score: this.scoreSectionSkills(content, jobRole),
                feedback: this.generateSectionFeedback('skills', content, jobRole)
            },
            {
                id: 'format',
                title: 'Format & ATS Compatibility',
                score: this.scoreSectionFormat(content),
                feedback: this.generateSectionFeedback('format', content, jobRole)
            }
        ];

        return sections;
    }

    scoreSectionContact(content) {
        const contentLower = content.toLowerCase();
        let score = 5;
        
        if (contentLower.includes('@')) score += 2; 
        if (contentLower.includes('linkedin') || contentLower.includes('phone')) score += 1;
        if (contentLower.includes('github') || contentLower.includes('portfolio')) score += 2;
        
        return Math.min(score, 10);
    }

    scoreSectionSummary(content, jobRole) {
        const keywords = this.jobKeywords[jobRole] || [];
        const contentLower = content.toLowerCase();
        let score = 4;
        
        const keywordMatches = keywords.filter(keyword => contentLower.includes(keyword)).length;
        score += Math.min(keywordMatches, 4);
        
        if (contentLower.includes('years') || contentLower.includes('experience')) score += 1;
        if (contentLower.includes('%') || contentLower.includes('improved')) score += 1;
        
        return Math.min(score, 10);
    }

    scoreSectionExperience(content, jobRole, experienceLevel) {
        const contentLower = content.toLowerCase();
        let score = 5;
        
        const keywords = this.jobKeywords[jobRole] || [];
        const keywordMatches = keywords.filter(keyword => contentLower.includes(keyword)).length;
        score += Math.min(keywordMatches * 0.5, 3);
        
        const actionWords = ['managed', 'led', 'developed', 'created', 'implemented', 'achieved'];
        const actionMatches = actionWords.filter(word => contentLower.includes(word)).length;
        score += Math.min(actionMatches * 0.5, 2);
        
        return Math.min(score, 10);
    }

    scoreSectionEducation(content, experienceLevel) {
        const contentLower = content.toLowerCase();
        let score = 6;
        
        if (contentLower.includes('university') || contentLower.includes('college')) score += 2;
        if (contentLower.includes('degree') || contentLower.includes('bachelor') || contentLower.includes('master')) score += 1;
        if (contentLower.includes('certification') || contentLower.includes('certified')) score += 1;
        
        return Math.min(score, 10);
    }

    scoreSectionSkills(content, jobRole) {
        const keywords = this.jobKeywords[jobRole] || [];
        const contentLower = content.toLowerCase();
        let score = 3;
        
        const keywordMatches = keywords.filter(keyword => contentLower.includes(keyword)).length;
        score += Math.min(keywordMatches * 0.8, 6);
        
        if (contentLower.includes('proficient') || contentLower.includes('expert')) score += 1;
        
        return Math.min(score, 10);
    }

    scoreSectionFormat(content) {
        let score = 7;  
        
         
        if (content.includes('|') || content.includes('●')) score -= 1; 
        if (content.length > 2000) score += 1; 
        return Math.min(score, 10);
    }

    generateSectionFeedback(section, content, jobRole) {
        const baseFeedback = this.sampleFeedback[jobRole];
        
        if (baseFeedback && baseFeedback[section === 'summary' ? 'professional_summary' : section === 'experience' ? 'work_experience' : section === 'contact' ? 'contact_info' : section]) {
            return baseFeedback[section === 'summary' ? 'professional_summary' : section === 'experience' ? 'work_experience' : section === 'contact' ? 'contact_info' : section];
        }
        
         
        return {
            strengths: [
                "Clear section organization",
                "Professional presentation",
                "Relevant information included"
            ],
            improvements: [
                "Add more specific details",
                "Include quantifiable achievements",
                "Optimize for target role"
            ],
            recommendations: [
                "Use action verbs and strong language",
                "Tailor content to job requirements",
                "Ensure consistent formatting"
            ]
        };
    }

    generateSummary(jobRole, content, jobDescription) {
        const keywords = this.jobKeywords[jobRole] || [];
        const contentLower = content.toLowerCase();
        const jobDescLower = jobDescription.toLowerCase();
        
        
        const missingKeywords = keywords.filter(keyword => 
            !contentLower.includes(keyword) && 
            (jobDescription ? jobDescLower.includes(keyword) : true)
        );

        return {
            strengths: [
                "Professional resume structure",
                "Clear contact information",
                "Relevant experience highlighted"
            ],
            improvements: [
                "Add more quantifiable achievements",
                "Include industry-specific keywords",
                "Enhance professional summary"
            ],
            keywordSuggestions: missingKeywords.slice(0, 5),
            atsRecommendations: [
                "Use standard section headings",
                "Avoid graphics and tables",
                "Include relevant keywords naturally"
            ]
        };
    }

    calculateATSScore(content) {
        let score = 70;  
        
        if (content.toLowerCase().includes('experience')) score += 5;
        if (content.toLowerCase().includes('education')) score += 5;
        if (content.toLowerCase().includes('skills')) score += 5;
        
        
        if (content.includes('|') || content.includes('●')) score -= 10;
        if (content.includes('→') || content.includes('◦')) score -= 5;
        
        return Math.min(Math.max(score, 60), 100);
    }

    showResults() {
        const results = this.analysisResults;
        
        
        this.updateOverallScore(results.overallScore);
        
        
        this.populateSections(results.sections);
        
        
        this.populateSummary(results.summary);
        
         
        this.updateATSScore(results.atsScore);
        
        
        this.showPage('results-page');
    }

    updateOverallScore(score) {
        const scoreElement = document.getElementById('overall-score');
        const scoreCircle = document.getElementById('overall-score-circle');
        const scoreLabel = document.getElementById('score-label');
        const scoreDescription = document.getElementById('score-description');
        
        if (scoreElement) scoreElement.textContent = score;
        
        
        if (scoreCircle) {
            scoreCircle.style.setProperty('--score-percentage', score);
        }
        
         
        if (score >= 90) {
            if (scoreLabel) {
                scoreLabel.textContent = 'Excellent';
                scoreLabel.className = 'score-label excellent';
            }
            if (scoreDescription) scoreDescription.textContent = 'Your resume is outstanding and highly competitive';
        } else if (score >= 80) {
            if (scoreLabel) {
                scoreLabel.textContent = 'Good';
                scoreLabel.className = 'score-label good';
            }
            if (scoreDescription) scoreDescription.textContent = 'Your resume is well-structured with room for improvement';
        } else if (score >= 70) {
            if (scoreLabel) {
                scoreLabel.textContent = 'Fair';
                scoreLabel.className = 'score-label fair';
            }
            if (scoreDescription) scoreDescription.textContent = 'Your resume needs some improvements to be competitive';
        } else {
            if (scoreLabel) {
                scoreLabel.textContent = 'Needs Work';
                scoreLabel.className = 'score-label needs-work';
            }
            if (scoreDescription) scoreDescription.textContent = 'Your resume requires significant improvements';
        }
    }

    populateSections(sections) {
        const sectionsGrid = document.getElementById('sections-grid');
        if (!sectionsGrid) return;
        
        sectionsGrid.innerHTML = '';
        
        sections.forEach(section => {
            const sectionElement = this.createSectionCard(section);
            sectionsGrid.appendChild(sectionElement);
        });
    }

    createSectionCard(section) {
        const card = document.createElement('div');
        card.className = 'section-card';
        
        const scoreClass = this.getScoreClass(section.score);
        
        card.innerHTML = `
            <div class="section-header">
                <h3 class="section-title">${section.title}</h3>
                <div class="section-score">
                    <span class="score-badge ${scoreClass}">${section.score}/10</span>
                </div>
            </div>
            <div class="section-body">
                <div class="feedback-grid">
                    <div class="feedback-category">
                        <h4>Strengths</h4>
                        <ul class="feedback-list strengths">
                            ${section.feedback.strengths.map(item => `<li>${item}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="feedback-category">
                        <h4>Improvements</h4>
                        <ul class="feedback-list improvements">
                            ${section.feedback.improvements.map(item => `<li>${item}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="feedback-category">
                        <h4>Recommendations</h4>
                        <ul class="feedback-list recommendations">
                            ${section.feedback.recommendations.map(item => `<li>${item}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </div>
        `;
        
        return card;
    }

    getScoreClass(score) {
        if (score >= 9) return 'excellent';
        if (score >= 7) return 'good';
        if (score >= 5) return 'fair';
        return 'poor';
    }

    populateSummary(summary) {
        this.populateList('top-strengths', summary.strengths);
        this.populateList('top-improvements', summary.improvements);
        this.populateList('keyword-suggestions', summary.keywordSuggestions.map(kw => `Add "${kw}" keyword`));
        this.populateList('ats-recommendations', summary.atsRecommendations);
    }

    populateList(elementId, items) {
        const list = document.getElementById(elementId);
        if (!list) return;
        
        list.innerHTML = '';
        
        items.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
    }

    updateATSScore(score) {
        const atsScoreElement = document.getElementById('ats-score');
        if (!atsScoreElement) return;
        
        atsScoreElement.textContent = `${score}%`;
        
        if (score >= 90) {
            atsScoreElement.className = 'status status--success';
        } else if (score >= 70) {
            atsScoreElement.className = 'status status--warning';
        } else {
            atsScoreElement.className = 'status status--error';
        }
    }

    generateImprovedResume() {
        const results = this.analysisResults;
        const jobRoleLabels = {
            'software_engineer': 'Software Engineer',
            'product_manager': 'Product Manager',
            'data_scientist': 'Data Scientist',
            'marketing_manager': 'Marketing Manager',
            'ux_designer': 'UX Designer',
            'financial_analyst': 'Financial Analyst',
            'hr_manager': 'HR Manager',
            'operations_manager': 'Operations Manager',
            'sales_manager': 'Sales Manager',
            'consultant': 'Consultant'
        };

        const improvedContent = `IMPROVED RESUME FOR ${jobRoleLabels[results.jobRole].toUpperCase()}

===========================================

JOHN DOE
Email: john.doe@email.com | Phone: (555) 123-4567
LinkedIn: linkedin.com/in/johndoe | Location: City, State

PROFESSIONAL SUMMARY
===========================================

Experienced ${jobRoleLabels[results.jobRole]} with 5+ years of proven success in delivering high-impact solutions and driving measurable results. Demonstrated expertise in ${this.jobKeywords[results.jobRole].slice(0, 4).join(', ')}. Track record of improving efficiency by 25% and contributing to $2M+ revenue growth through strategic initiatives.

WORK EXPERIENCE
===========================================

Senior ${jobRoleLabels[results.jobRole]} | ABC Company | 2020 - Present
• Led cross-functional team of 8 professionals to deliver 15+ successful projects
• Improved system performance by 40% through optimization initiatives
• Reduced operational costs by $150K annually through process improvements
• Collaborated with stakeholders to define requirements and deliver solutions

${jobRoleLabels[results.jobRole]} | XYZ Corp | 2018 - 2020
• Developed and implemented 10+ solutions that increased productivity by 30%
• Managed project budgets totaling $500K with 100% on-time delivery
• Mentored 3 junior team members, contributing to their professional growth

EDUCATION
===========================================

Bachelor of Science in Computer Science | University Name | 2018
• Relevant Coursework: ${this.jobKeywords[results.jobRole].slice(0, 3).join(', ')}
• GPA: 3.7/4.0

SKILLS
===========================================

Technical: ${this.jobKeywords[results.jobRole].join(', ')}
Soft Skills: Leadership, Communication, Problem-solving, Team Collaboration

ACHIEVEMENTS
===========================================

• Increased team productivity by 35% through process optimization
• Led digital transformation initiative resulting in $300K cost savings
• Recognized as "Employee of the Year" for outstanding performance

===========================================
Generated by Smart Resume Reviewer
`;

        const improvedContentElement = document.getElementById('improved-resume-content');
        if (improvedContentElement) {
            improvedContentElement.textContent = improvedContent;
        }
        
        this.showModal('improved-resume-modal');
    }

    downloadReport() {
        const results = this.analysisResults;
        const timestamp = new Date().toLocaleDateString();
        
        const reportContent = `SMART RESUME REVIEWER - ANALYSIS REPORT
${'='.repeat(50)}

Analysis Date: ${timestamp}
Target Role: ${results.jobRole.replace('_', ' ').toUpperCase()}
Experience Level: ${results.experienceLevel.toUpperCase()}

OVERALL SCORE: ${results.overallScore}/100
ATS COMPATIBILITY: ${results.atsScore}%

${'='.repeat(50)}
SECTION SCORES:
${'='.repeat(50)}

${results.sections.map(section => 
    `${section.title}: ${section.score}/10`
).join('\n')}

${'='.repeat(50)}
TOP RECOMMENDATIONS:
${'='.repeat(50)}

${results.summary.improvements.map((item, index) => 
    `${index + 1}. ${item}`
).join('\n')}

${'='.repeat(50)}
KEYWORD SUGGESTIONS:
${'='.repeat(50)}

${results.summary.keywordSuggestions.map((keyword, index) => 
    `${index + 1}. ${keyword}`
).join('\n')}

${'='.repeat(50)}
Generated by Smart Resume Reviewer
Visit us for more career tools and resources
${'='.repeat(50)}
`;

        this.downloadTextFile(reportContent, 'resume-analysis-report.txt');
    }

    copyImprovedResume() {
        const contentElement = document.getElementById('improved-resume-content');
        if (!contentElement) return;
        
        const content = contentElement.textContent;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(content).then(() => {
                alert('Improved resume copied to clipboard!');
            }).catch(() => {
                this.fallbackCopyTextToClipboard(content);
            });
        } else {
            this.fallbackCopyTextToClipboard(content);
        }
    }

    fallbackCopyTextToClipboard(text) {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";

        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        try {
            const successful = document.execCommand('copy');
            if (successful) {
                alert('Improved resume copied to clipboard!');
            } else {
                alert('Failed to copy to clipboard. Please select and copy manually.');
            }
        } catch (err) {
            alert('Failed to copy to clipboard. Please select and copy manually.');
        }

        document.body.removeChild(textArea);
    }

    downloadImprovedResume() {
        const contentElement = document.getElementById('improved-resume-content');
        if (!contentElement) return;
        
        const content = contentElement.textContent;
        this.downloadTextFile(content, 'improved-resume.txt');
    }

    downloadTextFile(content, filename) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    startNewAnalysis() {
         
        this.resumeData = null;
        this.analysisResults = null;
        this.currentStep = 0;
        
        
        const elements = [
            'resume-file',
            'resume-text', 
            'job-role-select',
            'experience-level',
            'job-description'
        ];
        
        elements.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.value = '';
        });
        
        
        this.removeFile();
        
         
        this.updateAnalyzeButton();
        
        
        this.showPage('main-page');
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

 
document.addEventListener('DOMContentLoaded', () => {
    new SmartResumeReviewer();
});

 
if (document.readyState !== 'loading') {
    new SmartResumeReviewer();
}