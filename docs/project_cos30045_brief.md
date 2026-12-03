### **Purpose**

The purpose of this submission is to demonstrate that you and your team can develop an interactive data visualisation for the Data Visualisation Project that meets user needs.

The submission consists of two parts:

1. Design Book (evidence of data processing and your design process)   
   2. Website displaying an interactive data visualisation and associated code

Your Project must satisfy the brief provided in: \[[2026 Data Visualisation Project Brief](#2026-data-visualisation-project-brief)\]

### **Submission Requirements**

#### **File 1: Design Book**

*Format:* Written Assignment (IMPORTANT \- see: \[[Visualization Design Book](#visualisation-design-book)\])

*Word Limit*: None

*Filetype*: PDF

#### **File 2: Data Processing**

*Format*: knwf (KNIME file \- file and WORKFLOW name MUST include team name, file **must include data**)

**Links: Website**

*Item*: Link to website with charts programmed in D3.

*Item*: Link to GitHub site containing code.

## Visualisation Design Book {#visualisation-design-book}

### Title Page

Includes:

* descriptive title (e.g., ‘Data Visualisation Project’ is not acceptable)  
  * team name and student names and IDs  
    * tutorial day and time  
    * year and semester  
    * word count

### Table of Contents

### 1 Introduction

#### 1.1 Background and Motivation

* Define the target audience (e.g., general public, analysts, policymakers, business users).  
  * Explain the importance of the visualisation. What problem does it address?  
    * Describe the key tasks users will perform using this visualisation.

#### 1.2 Visualisation Purpose

* Define the specific questions users should be able to answer or what you are trying to achieve by making the visualisation  
  * List the benefits of the completed visualisation, explaining its impact on decision-making.

### 2 Data

#### 2.1 Data Source and Governance

* Identify the original data source(s) and provide links where applicable.  
  * Include a brief data summary table (e.g., number of records, key attributes, update frequency)  
    * Discuss data governance, including:  
      * Data collection process  
      * Data quality assessment  
      * Security, privacy, and ethical considerations  
    * Demonstrate how the data supports answering the questions from Section 1.2

#### 2.2 Data Processing and Analysis

* List key attributes and their data types (categorical, ordinal, interval, ratio/quantitative)  
  * Describe the data cleaning process, including:  
    * Handling missing values  
      * Removing duplicates  
      * Normalisation, transformation, and derived variables  
      * Data filtering and joining datasets  
    * Include a screenshot of the KNIME workflow and append the .knfw file to the submission

#### 2.3 Data Exploration

* Conduct exploratory data analysis using KNIME or other tools.  
  * Provide summary statistics and screenshots of exploratory data visualisations to understand patterns and outliers  
    * Discuss initial observations and any challenges encountered

### 3 Visualisation Design

This section should include:

#### 3.1 Website Design

Create a wireframe of your webpage layout, showing:

* Navigation structure  
  * Placement of headings, text, and charts  
    * Provide a wireframe using tools like Figma, Miro, PowerPoint (or a hand-drawn sketch).

Create a storyboard showing how users will interact with your website and data visualisation to answer their question or achieve your purpose

#### 3.2 Visualisation Design

* Explain the chart types chosen (e.g., bar, scatter, line, area, Sankey, parallel coordinates etc) and why they are appropriate.  
  * Discuss adherence to good design principles, including:  
    * Graphical integrity (avoiding misleading charts)  
      * Accessibility (colourblind and web-friendly palettes, font size)  
      * Scalability (responsiveness across different screen sizes)  
    * Explain how graphical elements (colour, shape, size, annotations) are used to represent data differences effectively.  
    * Justify colour choices, labelling, and layout decisions.  
    * Describe how you will use annotations and tooltips to enhance user understanding.  
    * Use sketches and/or screenshots to demonstrate design decisions. 

#### 3.3 Interaction Design 

* Describe interactive features (e.g., zooming, filtering, tooltips, animations) and their role in improving user experience.  
  * Provide a table of interactions, explaining:  
    * The interaction method (hover, click, drag, etc.)  
      * The expected user behaviour and response

### 4 Iteration and Validation

#### 4.1 Testing and refinements

* Describe the iterative process of testing and improving the visualisation  
  * Include feedback received (from peers, users, or instructors) and how changes were made in response  
    * Provide before-and-after comparisons using screenshots/sketches  
    * Discuss any adjustments made to design due to programming issues  
    * Discuss accessibility features of design/programming

#### 4.2 Usability evaluation

* Conduct a usability evaluation

### 5 Conclusion and Future Improvements

Summarise key findings of the project and lessons learnt.

Identification of possible future improvements.

### References

References consulted (blogs, books, academic papers, discussion/help forums \- for both design and programming)

### Appendices

Gen AI Declaration

Usability evaluation test materials (if used)

Notes/data collected in usability evaluation (if used)

## 2026 Data Visualisation Project Brief {#2026-data-visualisation-project-brief}

### Hospitalised Injuries from Road Crashes in Australia

#### Background

Road traffic accidents represent a significant public health issue in Australia. They are consistently identified as one of the leading causes of injury-related hospitalisation nationally. 

[https\://www\.aihw.gov.au/reports/injury/injury-in-australia/contents/ranked-causes](https://www.aihw.gov.au/reports/injury/injury-in-australia/contents/ranked-causes)

Each year, tens of thousands of individuals are admitted to hospital due to injuries sustained in road traffic accidents. While fatalities often receive substantial media and policy attention, non-fatal injuries constitute a considerably larger and ongoing burden on individuals, families, communities, and the healthcare system.

Australian government agencies publish detailed, open-access datasets documenting hospitalised injuries resulting from road traffic accidents. These datasets include injury counts by year, jurisdiction, demographic characteristics, road user type, and selected population groups. 

### Project Aim

The aim of this project is to critically analyse and visualise trends related to hospitalised injuries from road traffic accidents in Australia.

Students are expected to:

* Conduct independent exploration of the dataset  
  * Identify and articulate substantively meaningful patterns, trends, or contrasts  
    * Design and implement visualisations that effectively communicate analytical insights  
    * Construct a structured narrative supported by empirical evidence and presented as an interactive web visualisation.

This project emphasises data processing, exploration and analysis and purposeful visual design. It is not intended to produce an unconstrained exploratory dashboard enabling users to view every possible data combination. Rather, the focus is on developing a data story supported by appropriate visual representations.

### Team Design Task

Working in teams of two, you will design and implement one or more interactive data visualisations intended for a web-based audience. Your visualisation(s) must:

* Present a clear and analytically grounded narrative about hospitalised road crash injuries  
  * Enable users to explore selected dimensions of the dataset in a structured and meaningful way  
    * Demonstrate considered design decisions regarding layout, interaction, and visual encoding, and  
    * Support both exploratory analysis and explanatory communication.

In addition, your team is required to:

* document your data processing and design process  
  * conduct and document a usability evaluation of your visualisation using appropriate usability testing methods. 

You may draw on relevant domain literature and supplementary datasets to contextualise and interpret observed patterns. However, the primary emphasis of this assessment is on identifying, analysing, and communicating meaningful insights grounded in the hospitalisation data itself.

#### Dataset

The primary dataset for this project is as follows:

Bureau of Infrastructure and Transport Research Economics (BITRE) Hospitalised Injury Data:

[https\://www\.bitre.gov.au/publications/ongoing/hospitalised-injury](https://www.bitre.gov.au/publications/ongoing/hospitalised-injury)

The dataset comprises:

* National hospitalised injury counts (2011–2021)  
  * State and Territory hospitalised injury counts (2011–2021)  
    * First Nations Peoples hospitalised injury counts (2011–2021)

An accompanying Data Dictionary

Although summary tables are provided in the data files, you are strongly encouraged to derive your own aggregations and transformations directly from the **raw data** where appropriate (see last tab of each data file).

BRITE has developed a Power BI application (“[Hospitalised injuries from road crashes](https://app.powerbi.com/view?r=eyJrIjoiZWQ0NTQ3ZDMtYWM1ZS00ZTNhLTlmZmMtZWY1MWFjOWNjODc5IiwidCI6ImFhMjFiNjQwLWJhYzItNDU2ZC04NTA1LWYyY2MwN2Y1MTc4NCJ9)”) to help users explore some aspects of the data set. You will be required to undertake a critical analysis of this dashboard for the Critique Assignment. However, this application should be treated as contextual reference only. Its structure and scope are limited, and replication of its design or purpose is neither required nor encouraged in your project.

#### Note on Interpreting Count Data

The BITRE dataset reports absolute counts of hospitalised injuries. Direct comparison of raw counts across jurisdictions, demographic groups etc may be misleading where substantial differences in population size exist (e.g., Northern Territory compared with Victoria). You are not required to normalise this data to pass this assessment. However, it must be clear in your data story narrative that you are aware of its limitations.

**NOTE: For more complicated/custom charts and data sets necessary for high marks in some project assessment criteria your team will need to undertake further independent research.**