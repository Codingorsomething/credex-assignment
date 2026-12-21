\# Product Metrics — TokenTrim



\## 1. North Star Metric



TokenTrim's North Star metric is \*\*Monthly Qualified Workload Analyses\*\*: the number of completed workload analyses in a month that produce a cost comparison and are followed by a meaningful user action, such as saving or sharing a report or submitting a request for further discussion.



This metric is more useful than daily active users because TokenTrim solves an occasional but valuable problem. A developer may only need a detailed cost review when API expenditure increases, a new model is introduced or an engineering budget is being reviewed. The goal is therefore to measure useful outcomes rather than frequent visits.



\## 2. Three Input Metrics



1\. \*\*Visitor-to-analysis conversion:\*\* The percentage of unique landing-page visitors who complete a workload analysis. This indicates whether the value proposition and input experience are clear.



2\. \*\*Analysis completion rate:\*\* The percentage of users who start entering workload information and successfully generate a report. A low rate may indicate confusing fields, validation problems or excessive friction.



3\. \*\*Report-to-follow-up conversion:\*\* The percentage of completed reports that lead to a share, saved report or contact enquiry. This indicates whether the analysis provides enough value to encourage further engagement.



\## 3. What to Instrument First



The first priority is an event-based funnel covering landing-page visits, analysis starts, successful report generation, report sharing and lead-form submissions. Each event should have a timestamp and anonymous session identifier so the funnel can be measured without unnecessarily collecting personal information.



The report-generation and lead-submission events are particularly important because TokenTrim already supports shareable reports and lead capture. Tracking these separately will help distinguish product usage from genuine commercial interest. Metrics should be reviewed monthly rather than optimized for daily engagement.



\## 4. When to Change Direction



An initial direction-change threshold would be fewer than 10% of completed reports resulting in a meaningful follow-up action after at least 100 completed analyses. This would suggest that users may find the calculator interesting but do not see enough value to engage further.



The response would be to interview users, examine where recommendations lose credibility and improve the clarity and actionability of savings explanations before investing more heavily in acquisition.



These are proposed measurement definitions and targets. They should be validated against actual product usage rather than presented as existing performance results.

