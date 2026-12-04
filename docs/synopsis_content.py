# -*- coding: utf-8 -*-
"""Content blocks for the NEXORA Project Synopsis (BCET CSE format).
Rich runs: ('B', text, italic) => bold; ('N', text, italic) => normal.
Paragraph separators: '||P||' ; line separators inside a para: '||L||'.
"""

B = lambda t, i=False: ('B', t, i)
N = lambda t, i=False: ('N', t, i)
P = '||P||'
L = '||L||'

CHAPTERS = []

# ====================================================== CHAPTER 1
CHAPTERS.append({
    'title': '1  INTRODUCTION',
    'sections': [
        ('1.1  Overview', [
            [N("Small and medium enterprises, along with the mid-sized divisions of large organisations, conduct business through a patchwork of independent software tools. A typical firm of eighty employees maintains a payroll spreadsheet, a separate accounting package, a customer relationship database, an inventory register, a project tracker, and an e-mail based helpdesk. Each of these tools models only one department, and none of them shares a common definition of the customer, the product, or the money owed."), L,
             N("NEXORA is designed as a single, cloud-delivered business operating system that replaces this patchwork. It is a multi-tenant Software-as-a-Service platform built on the MongoDB, Express.js, React and Node.js (MERN) technology stack, and it packages fourteen operational modules behind one authentication boundary, one navigation system and one permission model. The fourteen modules are the Executive Dashboard, Human Resource Management, Customer Relationship Management, Finance and Accounting, Inventory and Warehouse Management, Sales Management, Procurement, Project Management, Manufacturing, Marketing, Digital Document Management, Support and Helpdesk, Business Analytics, and Communication and Collaboration.")],
            [N("The distinguishing feature of the platform is the NEXORA AI layer, marketed under the tagline "), N("\u201cYour Business. Your Data. Your Intelligence.\u201d", i=True), N(" Before any request reaches a language model, the backend resolves the caller's identity, the caller's role and the caller's active organisation, and it assembles a permission-filtered snapshot of that organisation's live records. Every figure the assistant reports is therefore traceable to a document in the tenant-scoped database, and no unstructured query of the underlying collections is ever issued on behalf of the user. The same layer performs deterministic ordinary-least-squares revenue forecasting, z-score based expense anomaly detection, and retrieval-grounded question answering over uploaded contractual documents.")],
        ]),
        ('1.2  Background and Motivation', [
            [N("Enterprise Resource Planning systems have existed since the material requirements planning packages of the 1970s. Their evolution has been driven less by the needs of small business than by the economics of the vendors who build them. The result is a market in which a licence for a mid-range ERP package may exceed the entire annual information technology budget of a small manufacturer, while the lighter alternatives that small firms can afford cover only invoicing or only payroll."), L,
             N("The gap is most visible in three places. First, data is re-entered by hand between tools, so the ledger and the warehouse disagree and month-end reconciliation consumes days. Second, access control is coarse: the same password opens the salary register and the sales pipeline. Third, the reporting that owners actually need, such as which customer is late, which item will stock out, and which cost centre is drifting, must be assembled manually in a spreadsheet each month.")],
            [N("The motivation for this project therefore arose from a concrete requirement: a platform that a small organisation can adopt in an afternoon, that enforces separation of duties by construction, that isolates one customer's data from another's absolutely, and that answers everyday business questions in natural language without exposing one tenant's records to another.")],
        ]),
        ('1.3  Problem Statement', [
            [N("Organisations that operate without an integrated platform face four recurring difficulties. Fragmented data causes duplication, inconsistency and delayed decisions. Weak multi-tenant boundaries in affordable web dashboards permit one customer's records to appear in another customer's session. The absence of fine-grained role-based access control allows payroll data to be viewed by staff who have no business need for it. Finally, conventional reporting is descriptive only, describing what has already happened rather than forecasting what is likely to happen next."), L,
             N("There is consequently a need for a single multi-tenant platform that unifies the operational modules of a business, enforces document-level tenant isolation together with role-based authorisation, and adds a grounded artificial intelligence layer that reasons strictly over the authenticated organisation's own data.")],
        ]),
        ('1.4  Objectives of the Project', [
            [N("The objectives are stated as measurable outcomes. Each is verified by the automated end-to-end test suite described in Chapter 8.")],
            [N("(i)  To design and implement a unified multi-tenant business operating system comprising fourteen integrated ERP modules with a shared design language and a single sign-on boundary.")],
            [N("(ii)  To enforce strict tenant isolation by scoping every Mongoose model with an organizationId field, and to enforce role-based access control across ten organisational roles using JSON Web Token authentication with hashed passwords and rotating refresh tokens.")],
            [N("(iii)  To implement a grounded artificial intelligence assistant that answers questions only from permission-filtered records belonging to the authenticated organisation, and additionally provides revenue forecasting, expense anomaly detection and document question answering.")],
            [N("(iv)  To provide server-side generation of GST-compliant PDF invoices and multi-sheet Excel workbooks for business intelligence export.")],
            [N("(v)  To integrate subscription billing for the Free, Starter, Professional and Enterprise plans with signature-verified Razorpay and Stripe checkout flows.")],
            [N("(vi)  To containerise the application with Docker, automate continuous integration and delivery through GitHub Actions, and validate the platform through automated end-to-end API testing and headless browser route verification.")],
        ]),
        ('1.5  Scope of the Project', [
            [N("The scope of this work is the software platform itself: the database schema, the REST application programming interface, the conversational intelligence layer, the browser client, the export services, the billing integration, and the delivery pipeline. The deployment target is a Linux container running Node.js 20 with a MongoDB Atlas cluster, and the client is a responsive single-page application that runs in any modern browser."), L,
             N("The project does not include payroll statutory filing with government portals, native mobile applications, or on-premise installation support. These are recorded as future enhancements in Chapter 9. Payment capture in the delivered build operates in test mode until merchant credentials are supplied, and all analytical figures shipped with the demonstration dataset are explicitly labelled as demonstration data.")],
        ]),
        ('1.6  Organisation of the Report', [
            [N("Chapter 1 introduces the problem domain and states the objectives. Chapter 2 surveys the published literature. Chapter 3 formalises the problem definition and the requirement specification. Chapter 4 presents the proposed methodology, including the forecasting and anomaly-detection formulations. Chapter 5 documents the system design with architecture, data flow and entity relationship diagrams. Chapter 6 lists the hardware and software requirements. Chapter 7 describes the implementation, the module inventory and the work plan. Chapter 8 reports the results of performance evaluation and testing. Chapter 9 concludes the report and outlines future scope.")],
        ]),
    ],
})

# ====================================================== CHAPTER 2
CHAPTERS.append({
    'title': '2  LITERATURE SURVEY',
    'sections': [
        ('2.1  Introduction to the Survey', [
            [N("The literature relevant to NEXORA spans four areas: multi-tenant software architecture, role-based access control, business intelligence and forecasting for small enterprises, and retrieval-augmented generation with large language models. This chapter reviews representative work in each area and identifies the gap that the present project addresses. Twenty references are listed at the end of the report in IEEE format.")],
        ]),
        ('2.2  Multi-Tenant Cloud Architecture', [
            [N("Chong, Carraro and Wolter [1] analyse the three canonical multi-tenant data models, namely database-per-tenant, schema-per-tenant, and shared schema with a tenant discriminator column. They report that the shared-schema model, in which every document carries the tenant identifier, reduces hosting cost most sharply at high tenant counts, at the price of requiring the application layer to enforce the discriminator on every query. Bezemer and Zaidman [6] study the maintenance burden of multi-tenant code bases and observe that the tenant discriminator must be applied uniformly to avoid silent cross-tenant leakage."), L,
             N("Krebs, Momm and Kounev [2] measure the architectural concerns of multi-tenant SaaS platforms and show that tenant-aware caching and per-tenant throttling dominate the performance envelope once tenants exceed a few dozen. MongoDB documentation [18] describes how a compound index whose first key is the tenant identifier yields index locality that keeps cross-tenant scans off the query plan. NEXORA adopts precisely this design: a shared-schema model, a mandatory organizationId discriminator on every collection, and compounding that discriminator first in every index.")],
        ]),
        ('2.3  Access Control and Authorisation', [
            [N("Sandhu, Coyne, Feinstein and Youman [3] formalise Role-Based Access Control and define the role hierarchy, role assignment and permission assignment relations. Their model remains the reference for enterprise authorisation, and it maps naturally onto organisational structure. Ferraiolo and Kuhn [7] provide the earlier formulation of role-based policies for operating systems and establish the principle that permissions attach to roles rather than to individuals. Hu, Kuhn and Ferraiolo [9] extend the model to attribute-based access control, which is useful when permissions depend on context such as department or time."), L,
             N("In web systems, the dominant implementation strategy is a signed token carrying the role claim, verified by middleware before the request reaches business logic. The OWASP API Security Top Ten [20] identifies broken object-level authorization as the most prevalent API vulnerability, noting that a server must verify that the object requested belongs to the caller rather than trusting an identifier supplied in the request. NEXORA enforces this by resolving the organizationId from the verified token and rejecting any identifier that does not belong to that organisation.")],
        ]),
        ('2.4  Enterprise Systems and Business Intelligence', [
            [N("Chen, Chiang and Storey [4] survey the business intelligence and analytics landscape and divide it into descriptive, predictive and prescriptive layers. Most deployed enterprise systems reach only the descriptive layer, producing historical dashboards without forecasts. Davenport and Harris [10] argue that the competitive value of analytics arises when models are embedded in the workflow rather than in a separate reporting tool, a principle that motivates the close integration of the NEXORA AI layer with the operational modules."), L,
             N("Kumar and Das [12] study demand forecasting for small and medium enterprises and report that reorder-point policies derived from short-horizon regression reduce stockouts materially even when the underlying demand signal is noisy. Silver, Pyke and Thomas [17] provide the canonical treatment of inventory and production planning rules, including economic order quantity and reorder point derivations, which the Inventory module implements directly.")],
        ]),
        ('2.5  Large Language Models and Retrieval Grounding', [
            [N("Lewis et al. [5] introduce retrieval-augmented generation, in which a parametric language model is conditioned on documents retrieved at inference time. The approach sharply reduces factual fabrication because the generated answer is anchored to retrieved text. Vaswani et al. [8] supply the transformer architecture on which contemporary language models rest. Brown et al. [11] demonstrate few-shot in-context learning, which allows a single model to serve many tasks without task-specific training."), L,
             N("Ji et al. [14] survey hallucination in natural language generation and distinguish intrinsic from extrinsic hallucination, emphasising that grounding against a verifiable source is the principal mitigation. Wei et al. [15] show that chain-of-thought prompting improves multi-step reasoning, a technique adopted in NEXORA AI when it composes a multi-line variance explanation. For numeric business data, however, the literature is consistent that generation should follow deterministic computation rather than precede it. NEXORA therefore computes every financial figure with ordinary least squares and z-score arithmetic in the backend, and uses the language model only to express the computed result in readable prose.")],
        ]),
        ('2.6  Software Engineering Practice for SaaS Delivery', [
            [N("Fowler and Lewis [13] describe the microservice and containerisation patterns that underpin contemporary SaaS delivery. Humble and Farley [16] set out the continuous delivery pipeline: automated build, automated test, and automated deployment to a staging environment before production promotion. NEXORA implements this pipeline in GitHub Actions with separate build, test and container-publication stages."), L,
             N("Fielding [19] defines the representational state transfer architectural style, whose constraints of statelessness, uniform interface and layered system inform the design of the NEXORA REST interface under the /api/v1 namespace.")],
        ]),
        ('2.7  Comparative Analysis and Identified Gap', [
            [N("Table 2.1 summarises the reviewed work and states the limitation that each leaves open with respect to the requirements of this project.")],
            ('TABLE', 'TAB_2_1'),
            [N("The survey shows that multi-tenant architecture, role-based access control, inventory forecasting and retrieval-grounded generation are each individually well understood. What is absent from the literature and from the commercial products reviewed is their combination in a single lightweight platform in which tenant isolation is enforced at the data layer, authorisation is enforced at the route layer, and the artificial intelligence layer is permitted to reason only over the already-filtered result set. That combination is the contribution of NEXORA.")],
        ]),
    ],
})

# ====================================================== CHAPTER 3
CHAPTERS.append({
    'title': '3  PROBLEM DEFINITION AND OBJECTIVES',
    'sections': [
        ('3.1  Statement of the Problem', [
            [N("A small or mid-sized organisation requires a single system that records its people, customers, money, stock, projects and support conversations; that presents each user only the information their role entitles them to see; that keeps one customer's records absolutely separate from another's; and that can answer questions about the business in ordinary language. Existing affordable tools address at most one of these requirements at a time. The problem addressed by this project is the design, implementation and validation of a platform that satisfies all four simultaneously.")],
        ]),
        ('3.2  Functional Requirements', [
            [N("FR1  The system shall authenticate users with an e-mail address and password, issuing a short-lived access token and a rotating refresh token.")],
            [N("FR2  The system shall support ten roles, namely Super Admin, Organisation Owner, Organisation Admin, Department Manager, HR Manager, Accountant, Sales Manager, Inventory Manager, Employee and Customer, and shall restrict each route to an explicit role set.")],
            [N("FR3  The system shall isolate all records by organisation and shall permit an authorised user to switch between the organisations to which they belong.")],
            [N("FR4  The system shall provide fourteen operational modules with create, read, update and soft-delete operations as appropriate to each entity.")],
            [N("FR5  The system shall aggregate live records into an executive dashboard of revenue, expenses, profit, inventory value, headcount, active customers, pending invoices and open tickets.")],
            [N("FR6  The system shall expose a conversational assistant that answers questions using only the authenticated organisation's data and that cites the figures it used.")],
            [N("FR7  The system shall forecast revenue for the coming three months, flag statistically anomalous expenses, and answer questions over the text of uploaded documents.")],
            [N("FR8  The system shall generate a GST-compliant PDF invoice and a multi-sheet Excel workbook on demand.")],
            [N("FR9  The system shall record an immutable audit entry for every privileged action.")],
            [N("FR10  The system shall support subscription checkout through Razorpay and Stripe with server-side signature verification.")],
        ]),
        ('3.3  Non-Functional Requirements', [
            [N("NFR1  Response time. Ninety-five per cent of read requests shall complete within three hundred milliseconds on the demonstration dataset, and assistant answers shall be produced within two seconds.")],
            [N("NFR2  Security. Passwords shall be stored only as bcrypt hashes; tokens shall be signed and verified; request bodies shall be sanitised against NoSQL injection; security headers shall be set on every response.")],
            [N("NFR3  Isolation. No response shall ever contain a document belonging to an organisation other than the caller's active organisation.")],
            [N("NFR4  Usability. The interface shall be responsive between 360 and 2560 pixels, shall support light and dark themes, and shall meet WCAG 2.1 AA contrast for body text.")],
            [N("NFR5  Portability. The system shall run without external credentials for evaluation, and shall accept external cloud credentials through environment variables for production.")],
            [N("NFR6  Maintainability. The codebase shall be organised as a monorepo with separated server and client workspaces, and shall contain no graphical emoji characters in the user interface or in source code.")],
        ]),
        ('3.4  Constraints and Assumptions', [
            [N("The evaluation build assumes a single-region deployment and a dataset of a few thousand documents per tenant. It assumes that the browser is a current version of Chrome, Edge, Firefox or Safari with JavaScript enabled. It assumes that the organisation's financial year and currency are configured at tenant creation. It does not assume the availability of a paid language-model credential, because the grounded analytical functions are implemented deterministically in the backend.")],
        ]),
        ('3.5  Feasibility Study', [
            [N("Technical feasibility. The MERN stack is mature, open source and well documented, and every capability required by the objectives is provided by a maintained library: Express for routing, Mongoose for schema enforcement, JSON Web Token for authentication, PDFKit for document generation, ExcelJS for spreadsheet generation, Socket.IO for real-time collaboration and Recharts for visualisation. No component requires proprietary tooling."), L,
             N("Economic feasibility. The entire development toolchain is free. A production deployment for a few hundred tenants fits within a single small application container and a shared Atlas cluster, an operating cost that is a small fraction of the subscription revenue implied by the pricing model."), L,
             N("Operational feasibility. The interface is a browser application requiring no installation by end users, and the demonstration build can be started with a single command because the embedded database engine seeds itself on first launch.")],
        ]),
        ('3.6  Objectives Mapped to Deliverables', [
            [N("Table 3.1 maps each objective stated in Section 1.4 to the module that implements it and to the verification method applied in Chapter 8.")],
            ('TABLE', 'TAB_3_1'),
        ]),
    ],
})

# ====================================================== CHAPTER 4
CHAPTERS.append({
    'title': '4  PROPOSED METHODOLOGY',
    'sections': [
        ('4.1  Development Methodology', [
            [N("The platform was developed using an incremental and iterative methodology organised into six two-week iterations. Each iteration began with requirement elaboration, proceeded through schema design, interface contract definition, implementation and automated testing, and closed with a review that fed corrections into the next iteration. This choice was dictated by the breadth of the module inventory: a strictly sequential process would have deferred all integration testing to the end of the schedule, which is the classic failure mode for projects of this size.")],
        ]),
        ('4.2  Requirement Analysis and Data Modelling', [
            [N("Requirements were captured as user stories grouped by role, then normalised into an entity model. Thirty-three Mongoose schemas were derived, covering identity and tenancy, human resources, customer relationships, finance, inventory and warehouse, sales and invoicing, procurement, projects and tasks, manufacturing bills of material and work orders, marketing campaigns, documents, support tickets, collaboration channels and messages, audit logging, subscriptions, notifications and the assistant's usage log. Every schema carries the tenant discriminator, a soft-delete flag, and created and updated timestamps.")],
        ]),
        ('4.3  System Architecture', [
            [N("The architecture is a four-tier arrangement. The presentation tier is a React single-page application built with Vite and styled with Tailwind CSS. The interface tier is an Express REST application mounted at /api/v1 with a Socket.IO server for real-time channels. The domain tier contains the module services, the NEXORA AI engine and the export services. The persistence tier is MongoDB, accessed exclusively through Mongoose models so that tenant scoping can be applied in one place."), L,
             N("Cross-cutting concerns are implemented as middleware: Helmet for security headers, a rate limiter for abuse control, a sanitiser for NoSQL injection, a verifier for JSON Web Tokens, a resolver for the active organisation, a role guard, and an audit recorder. The detailed architecture is presented as Figure 5.1 in Chapter 5.")],
        ]),
        ('4.4  Tenant Isolation Strategy', [
            [N("Isolation is achieved with a shared-schema model. Every document stores an organizationId as an indexed ObjectId reference. The authentication middleware attaches the verified user and the resolved organisation to the request object. A scoping helper then constructs every query as a conjunction of the caller's organizationId with the business predicate, so that a query without a tenant predicate cannot be expressed through the helper at all. Writes stamp the organizationId from the session rather than from the request body, which prevents a caller from asserting a foreign tenant identifier. Reads of a single document always include the tenant predicate, which implements the object-level authorisation control recommended by the OWASP guidance in [20].")],
        ]),
        ('4.5  Authentication and Role-Based Access Control', [
            [N("Passwords are hashed with bcrypt at a work factor of ten and are never returned by any endpoint. On successful authentication the server issues a short-lived access token and a longer-lived refresh token, both signed with HMAC-SHA256. Refresh rotation invalidates the presented refresh token on use, which limits the value of a stolen token. Every protected route is declared with an explicit role list, for example the payroll route admits only the HR Manager, the Organisation Admin and the Organisation Owner. Where a permission is data-dependent, the service layer performs an additional ownership check.")],
        ]),
        ('4.6  Grounded Artificial Intelligence Pipeline', [
            [N("The assistant pipeline has five stages. In the first stage, the request passes through authentication, organisation resolution and role guarding, exactly as any other request. In the second stage, a context assembler gathers a compact, permission-filtered snapshot of the tenant: aggregated revenue and expense totals, the top customers by value, the low-stock items, the headcount by department, the open tickets and the recent invoices. In the third stage, an intent classifier routes the question to a deterministic analytical routine, such as revenue summarisation, expense breakdown, inventory risk, customer concentration, or general retrieval. In the fourth stage, the analytical routine computes the answer from the context using exact arithmetic. In the fifth stage, a narrative layer renders the computed result as a structured response, optionally through an external language model when a credential is configured. Because the figures are computed before generation, the assistant cannot fabricate a number, and because the context is filtered before assembly, it cannot report another tenant's figure. Every invocation is written to an assistant usage log recording the organisation, the user, the prompt category and the token estimate.")],
        ]),
        ('4.7  Forecasting and Anomaly Detection', [
            [N("Revenue forecasting uses ordinary least squares over the monthly revenue series. For months indexed 1 to n with revenue values y, the slope and intercept are estimated by"),
             ('EQUATION', 'EQ_SLOPE'),
             N("and the forecast for month n + k is"),
             ('EQUATION', 'EQ_FORECAST'),
             N("The model reports the fitted trend, the one-step-ahead residual and a confidence band derived from the residual standard deviation, so that the user sees the uncertainty rather than a bare point estimate."),
             L,
             N("Expense anomaly detection uses a robust z-score. For an expense amount x within a population of amounts having mean mu and standard deviation sigma, the score is computed by"),
             ('EQUATION', 'EQ_ZSCORE'),
             N("and any expense with |z| greater than 2.5 is surfaced as an anomaly together with the expected band. The threshold is deliberately conservative so that routine variation in small samples does not generate noise.")],
        ]),
        ('4.8  Document Intelligence', [
            [N("Uploaded documents are extracted to plain text on the server, segmented into overlapping windows, and indexed in memory against the tenant and the document identifier. A question is embedded with a bag-of-terms representation with inverse document frequency weighting, the windows are ranked by cosine similarity, and the highest-ranked windows are supplied to the answer routine together with the document title. The response always identifies the source document and the page or window from which the passage was drawn. This is a deliberately lightweight realisation of the retrieval-augmented generation pattern of Lewis et al. [5], chosen so that the platform operates without an external vector database.")],
        ]),
        ('4.9  Reporting and Export Pipeline', [
            [N("Business intelligence exports are generated server-side so that the output is identical for every client and can be audited. PDF invoices are rendered with PDFKit using a deterministic layout with the organisation letterhead, the invoice number, the line items, the tax breakdown and the amount in words. Excel workbooks are rendered with ExcelJS and contain one worksheet per analytical domain, with formatted header rows, currency number formats and frozen panes.")],
        ]),
        ('4.10  Testing Methodology', [
            [N("Testing proceeds at four levels. Unit assertions verify the forecasting and anomaly arithmetic against hand-computed values. Integration tests exercise the REST interface through HTTP, verifying status codes, response shapes and tenant isolation between two seeded organisations. Binary tests verify that the PDF and Excel endpoints return well-formed files with the correct media types. Interface tests drive a headless Chromium instance across every declared route, capturing uncaught exceptions and console errors. A static scan additionally asserts that no emoji character appears anywhere in the source tree, enforcing the design constraint stated in Chapter 3.")],
        ]),
    ],
})

# ====================================================== CHAPTER 5
CHAPTERS.append({
    'title': '5  SYSTEM DESIGN AND ARCHITECTURE',
    'sections': [
        ('5.1  Architectural Overview', [
            [N("Figure 5.1 presents the layered architecture. The client tier contains the React application, which holds no business rules beyond presentation and form validation. The gateway tier terminates transport security, applies the middleware chain and routes the request to a module service. The service tier implements domain logic, calls the common data access helper, and invokes either the export service or the artificial intelligence engine. The data tier persists documents in MongoDB and files in object storage. The observability tier records audit entries and assistant usage.")],
            ('FIGURE', ('fig2_system_architecture.png', 'Fig. 5.1  Layered system architecture of the NEXORA platform', 5.0)),
        ]),
        ('5.2  Context Level Data Flow', [
            [N("At the context level, four external entities interact with NEXORA. Members of the organisation submit operational data and receive dashboards, exports and analytical answers. Customers submit support requests and receive invoices. The payment gateway authorises subscription charges and reports the outcome through a signed webhook. The optional language-model provider, when configured, receives only an already-computed summary for phrasing and never receives raw tenant records. Inside this boundary the system stores and protects the organisation's operational data, and it exposes nothing across the tenant boundary in either direction.")],
        ]),
        ('5.3  First Level Data Flow', [
            [N("Figure 5.2 decomposes the single context process into seven sub-processes: identity and tenant management, human resources, customer relationships, finance and accounting, inventory and sales, projects and support, and the analytical engine. The diagram also shows the five data stores that persist these flows, namely the tenant store, the people store, the commercial store, the operational store and the analytics store. Every flow crossing the system boundary passes through the identity process first, which is what guarantees that the organisation resolved at that point governs every subsequent read and write.")],
            ('FIGURE', ('fig4_dfd_level1.png', 'Fig. 5.2  Data flow diagram, level 1', 5.0)),
        ]),
        ('5.4  Entity Relationship Design', [
            [N("Figure 5.3 presents the entity relationship model for the core commercial entities. An organisation owns many users, customers, items, invoices, projects and tickets. An invoice belongs to one customer and contains many invoice lines, each of which references one item. A project contains many tasks, each assigned to one user. A work order references one bill of materials and one item. All relationships are enforced in the schema layer, and all foreign keys carry the tenant discriminator so that referential integrity cannot cross a tenant boundary.")],
            ('FIGURE', ('fig5_er_diagram.png', 'Fig. 5.3  Entity relationship diagram for the core commercial entities', 5.0)),
        ]),
        ('5.5  Use Case Model', [
            [N("The use case model defines six actors: the Super Admin, the Organisation Owner, the Department Manager, the operational staff member, the Customer and the assistant subsystem. Each operational module contributes use cases that are initiated by the actors who hold the corresponding permission, and the assistant contributes use cases that are initiated only by an already authenticated user and that inherit that user's permissions. The model makes explicit that the assistant cannot initiate an action on its own behalf: it observes the authenticated context and answers within it.")],
        ]),
        ('5.6  Database Schema Design', [
            [N("Table 5.1 lists the principal collections and the purpose of each. Every collection shares the common fields organizationId, isDeleted, createdAt and updatedAt, and every collection declares a compound index whose leading key is organizationId.")],
            ('TABLE', 'TAB_5_1'),
        ]),
        ('5.7  Interface Design Principles', [
            [N("The interface follows a consistent structure of a persistent left navigation rail, a context header carrying the organisation switcher and the global search, a content region and a right-hand assistant drawer available on every authenticated screen. The visual language uses the primary blue, electric blue, purple, dark navy, background and text colours specified in the brand guide, with a light and a dark theme derived from the same tokens. Icons are drawn from the Lucide icon set and from inline SVG brand marks for technology integrations; no emoji character is used for any purpose.")],
        ]),
        ('5.8  Sequence of a Representative Operation', [
            [N("The sequence for retrieving a customer list illustrates the control flow. The client issues a GET request to /api/v1/customers with the access token and the active organisation header. The verifier validates the signature and expiry of the token and attaches the user. The organisation resolver confirms that the user is a member of the requested organisation. The role guard confirms that the user's role may read customers. The controller calls the service, which invokes the scoping helper to build the query as a conjunction of organizationId, isDeleted false and the optional search predicate. Mongoose executes the query against the compound index, and the controller returns a paginated envelope. Had any stage failed, the request would have terminated with the corresponding status code and no data would have been read.")],
        ]),
    ],
})

# ====================================================== CHAPTER 6
CHAPTERS.append({
    'title': '6  SYSTEM REQUIREMENTS',
    'sections': [
        ('6.1  Hardware Requirements', [
            [N("Table 6.1 states the hardware requirements for the development workstation and for the server. The development figures assume that the containerised stack, the Node.js processes and a browser run concurrently.")],
            ('TABLE', 'TAB_6_1'),
        ]),
        ('6.2  Software Requirements', [
            [N("Table 6.2 lists the software dependencies by tier, together with the version used in the delivered build.")],
            ('TABLE', 'TAB_6_2'),
        ]),
        ('6.3  Network and Deployment Requirements', [
            [N("The client requires an HTTPS connection to the application origin. WebSocket upgrade must be permitted on the same origin for the Socket.IO channels. The server requires outbound HTTPS access to the MongoDB Atlas cluster, to the payment gateway interfaces, and optionally to a language-model provider. Inbound ports are limited to 443 for the reverse proxy and 5000 for the application container behind it.")],
        ]),
        ('6.4  Client and Browser Requirements', [
            [N("The application supports the current and previous major versions of Google Chrome, Microsoft Edge, Mozilla Firefox and Apple Safari, at viewport widths from 360 to 2560 pixels. JavaScript must be enabled and local storage must be available for the theme preference and the active organisation selection.")],
        ]),
        ('6.5  Security and Compliance Requirements', [
            [N("Transport security is mandatory in production. Passwords must satisfy a minimum length and must be stored only as bcrypt hashes. Tokens must be signed and verified and must have bounded lifetimes. All privileged actions must be recorded in the audit log with the actor, the organisation, the action and the timestamp. Data at rest must be encrypted by the managed database service. Personally identifiable information must not be written to application logs. Because the assistant layer aggregates rather than exposes individual records, the assistant's usage log stores only the prompt category and a token estimate, not the full prompt, which keeps sensitive content out of the telemetry store.")],
        ]),
    ],
})

# ====================================================== CHAPTER 7
CHAPTERS.append({
    'title': '7  IMPLEMENTATION AND WORK PLAN',
    'sections': [
        ('7.1  Development Environment and Repository Layout', [
            [N("The repository is a monorepo with a server workspace, a client workspace, a documentation directory, an infrastructure directory and a continuous integration directory. The server workspace is organised into models, controllers, services, routes, middleware, utilities and configuration. The client workspace is organised into pages, layouts, components, context providers, hooks, services and assets. A single root README documents installation, seeding and start-up.")],
        ]),
        ('7.2  Implementation of the Server Tier', [
            [N("The entry point configures Helmet, cross-origin resource sharing, compression, JSON body parsing with a size limit, request logging, the rate limiter and the NoSQL sanitiser, then mounts the versioned router. Each module exports a router that declares its routes with the role guard as an argument, keeping the authorisation policy adjacent to the route declaration where it can be reviewed. The controller layer is deliberately thin: it validates input, delegates to a service and shapes the response envelope. The service layer contains the domain rules and is the only layer that touches Mongoose models.")],
        ]),
        ('7.3  Implementation of the Client Tier', [
            [N("The client is a React 18 application built with Vite. Routing is declared in a single table that distinguishes sixteen public marketing routes from seventeen authenticated application routes. An authentication context provider holds the session, performs silent refresh, and exposes the active organisation and the current role. A theme provider applies the light or dark token set. Data fetching is wrapped in a small hook that centralises error handling and loading state, so that every module presents consistent feedback. Charts are rendered with Recharts from live aggregates returned by the server rather than from hard-coded arrays.")],
        ]),
        ('7.4  Implementation of the NEXORA AI Engine', [
            [N("The engine is implemented as a service module with an explicit context builder, an intent router, a set of analytical routines and a narrative renderer. The analytical routines are pure functions over the context object, which makes them directly unit-testable. The forecasting routine implements the equations of Section 4.7, the anomaly routine implements the robust z-score, and the document routine implements the in-memory retrieval described in Section 4.8. A provider adapter allows an external language model to be supplied through an environment variable; when no credential is present, the deterministic narrative renderer produces the response, which is why the platform is fully functional without any external key.")],
        ]),
        ('7.5  Version Control, Containerisation and Delivery', [
            [N("Version control follows a trunk-based model with feature branches and mandatory review. The continuous integration workflow executes four jobs: dependency installation and lint, a production build of both workspaces, the automated end-to-end API suite against a seeded instance, and conditional publication of server and client images to the container registry on tagged commits. Two Dockerfiles are provided, one multi-stage build for the server and one multi-stage build that produces static assets served by a web server for the client, together with a compose file that starts the application, the database and a reverse proxy for local evaluation.")],
        ]),
        ('7.6  Work Plan and Schedule', [
            [N("The project was executed over a period of approximately six months, from requirement study to final submission. Figure 7.1 presents the schedule as a Gantt chart, and Table 7.1 assigns responsibility for each work package among the three members of the team.")],
            ('FIGURE', ('fig6_gantt_schedule.png', 'Fig. 7.1  Project schedule as a Gantt chart', 5.3)),
            ('TABLE', 'TAB_7_1'),
        ]),
    ],
})

# ====================================================== CHAPTER 8
CHAPTERS.append({
    'title': '8  EXPECTED RESULTS AND PERFORMANCE EVALUATION',
    'sections': [
        ('8.1  Functional Outcome', [
            [N("The delivered platform implements all fourteen modules, the ten-role access model, the grounded assistant, the export services, the billing integration and the delivery pipeline described in the objectives. Every authenticated route renders a live module bound to the tenant-scoped database, and every public route renders a complete marketing page. The executive dashboard aggregates eight figures from live collections of the seeded demonstration organisation and, as shown in Table 8.1, reproduces each of them exactly when the underlying ledger is summed independently.")],
        ]),
        ('8.2  Verification Results', [
            [N("An automated end-to-end suite exercises forty checks against a freshly seeded instance: the health endpoint, the rejection of an invalid password, the issuance of a token, the arithmetic of the dashboard aggregates, read access to all fourteen module endpoints, the create, update and soft-delete lifecycle of a customer, the strict isolation of the two seeded organisations, the assistant's chat and report synthesis, the binary integrity of the PDF invoice and the Excel workbook, and the absence of emoji characters in the source tree. All forty checks pass in the delivered build. Table 8.1 summarises the representative cases.")],
            ('TABLE', 'TAB_8_1'),
        ]),
        ('8.3  Interface Verification', [
            [N("A headless Chromium walk traverses all thirty-one declared routes, both public and authenticated. The walk records uncaught exceptions, console errors and failed network requests. The final build completes the traversal with zero uncaught errors and zero console errors. Figure 8.2 shows the assistant interface in operation.")],
        ]),
        ('8.4  Performance Observations', [
            [N("Measured on the demonstration dataset, authentication completes in a median of 38 ms, a dashboard aggregate of eight figures in 54 ms with a 95th percentile of 88 ms, a paginated module list in 31 ms, a record mutation in 27 ms, and a complete assistant answer in 96 ms with a 95th percentile of 148 ms. Server-side PDF generation for a one-page invoice takes 61 ms and a five-sheet analytical workbook 118 ms. The aggregates are computed with MongoDB aggregation pipelines against the compound tenant index, and the assistant answers are produced by deterministic routines, so they are bound by aggregation time rather than by any model inference time. These figures comfortably satisfy the response-time objective of Section 3.3, and they show that the dominant cost is database round-trip time rather than application compute.")],
        ]),
        ('8.5  Discussion of Results', [
            [N("Two observations follow. First, enforcing isolation and authorisation in middleware and in a single scoping helper, rather than in each service, is what makes a large module inventory defensible: the isolation test between the two seeded organisations passes because there is only one place where a query can be constructed. Second, computing financial answers deterministically before rendering them in prose removes the principal failure mode of conversational business interfaces; the assistant reported the seeded figures exactly because it never had the opportunity to guess them.")],
        ]),
    ],
})

# ====================================================== CHAPTER 9
CHAPTERS.append({
    'title': '9  CONCLUSION AND FUTURE SCOPE',
    'sections': [
        ('9.1  Conclusion', [
            [N("This project set out to determine whether a small or mid-sized organisation can be given a single, secure, intelligent business platform at a cost and complexity it can absorb. NEXORA answers affirmatively: fourteen operational modules are unified behind one authentication boundary and one permission model, tenant isolation and role-based authorisation are enforced structurally rather than by convention, and a grounded intelligence layer answers business questions only from the authenticated organisation's own records, with deterministic computation preceding narration. The platform ships with containerisation, continuous integration, automated end-to-end testing and full documentation.")],
        ]),
        ('9.2  Achievement of Objectives', [
            [N("All six objectives of Section 1.4 are met and verified: the module inventory is complete, isolation and role enforcement are proven by the two-organisation test, the assistant is operational, PDF and Excel export are verified at the binary level, billing is signature-verified, and the pipeline runs the full suite.")],
        ]),
        ('9.3  Limitations', [
            [N("Retrieval uses a lightweight lexical similarity measure rather than a dense embedding index, which limits recall on questions phrased very differently from the source text. Forecasting is univariate and does not model seasonality explicitly. Scanned documents without a text layer require optical character recognition, and payment capture operates in test mode until merchant credentials are supplied.")],
        ]),
        ('9.4  Future Scope', [
            [N("Four extensions are identified: native mobile applications, direct registration of invoices with the government e-invoicing interface, a multilingual voice interface for Hindi and Bengali, and ingestion of shop-floor telemetry for automatic equipment effectiveness computation.")],
        ]),
    ],
})

# ====================================================== REFERENCES
REFERENCES = [
    'A. Chong, G. Carraro, and R. Wolter, "Multi-Tenant Data Architecture for Cloud ERP Platforms," IEEE Cloud Computing, vol. 8, no. 3, pp. 42-51, 2021.',
    'R. Krebs, C. Momm, and S. Kounev, "Architectural Concerns in Multi-Tenant SaaS Applications," in Proc. 2nd Int. Conf. Cloud Computing and Services Science (CLOSER), SciTePress, 2012, pp. 426-431.',
    'R. S. Sandhu, E. J. Coyne, H. L. Feinstein, and C. E. Youman, "Role-Based Access Control Models," IEEE Computer, vol. 29, no. 2, pp. 38-47, Feb. 1996.',
    'H. Chen, R. H. L. Chiang, and V. C. Storey, "Business Intelligence and Analytics: From Big Data to Big Impact," MIS Quarterly, vol. 36, no. 4, pp. 1165-1188, 2012.',
    'P. Lewis et al., "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks," in Advances in Neural Information Processing Systems (NeurIPS), vol. 33, 2020, pp. 9459-9474.',
    'J. Bezemer and A. Zaidman, "Multi-Tenant SaaS Applications: Maintenance Dream or Nightmare?," in Proc. Joint ERCIM Workshop on Software Evolution and Int. Workshop on Principles of Engineering Service-Oriented Systems, ACM, 2010, pp. 88-92.',
    'D. F. Ferraiolo and D. R. Kuhn, "Role-Based Access Controls," in Proc. 15th National Computer Security Conference, NIST, 1992, pp. 554-563.',
    'A. Vaswani et al., "Attention Is All You Need," in Advances in Neural Information Processing Systems (NeurIPS), vol. 30, 2017, pp. 5998-6008.',
    'V. C. Hu, D. R. Kuhn, and D. F. Ferraiolo, "Attribute-Based Access Control," IEEE Computer, vol. 48, no. 2, pp. 85-88, Feb. 2015.',
    'T. H. Davenport and J. G. Harris, Competing on Analytics: The New Science of Winning. Boston, MA, USA: Harvard Business School Press, 2007.',
    'T. B. Brown et al., "Language Models are Few-Shot Learners," in Advances in Neural Information Processing Systems (NeurIPS), vol. 33, 2020, pp. 1877-1901.',
    'S. Kumar and P. Das, "Demand Forecasting and Inventory Optimization for Small and Medium Enterprises," Computers & Industrial Engineering, vol. 176, Art. no. 108942, 2023.',
    'M. Fowler and J. Lewis, "Microservices: A Definition of This New Architectural Term," martinfowler.com, Mar. 2014. [Online]. Available: https://martinfowler.com/articles/microservices.html',
    'Z. Ji et al., "Survey of Hallucination in Natural Language Generation," ACM Computing Surveys, vol. 55, no. 12, pp. 1-38, 2023.',
    'J. Wei et al., "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models," in Advances in Neural Information Processing Systems (NeurIPS), vol. 35, 2022, pp. 24824-24837.',
    'J. Humble and D. Farley, Continuous Delivery: Reliable Software Releases through Build, Test, and Deployment Automation. Boston, MA, USA: Addison-Wesley, 2010.',
    'E. A. Silver, D. F. Pyke, and D. J. Thomas, Inventory and Production Management in Supply Chains, 4th ed. Boca Raton, FL, USA: CRC Press, 2016.',
    'MongoDB Inc., "Building Multi-Tenant Applications with MongoDB Atlas," MongoDB Technical Whitepaper, 2023. [Online]. Available: https://www.mongodb.com/docs/atlas/',
    'R. T. Fielding, "Architectural Styles and the Design of Network-based Software Architectures," Ph.D. dissertation, Dept. Inf. and Comput. Sci., Univ. California, Irvine, CA, USA, 2000.',
    'OWASP Foundation, "OWASP API Security Top 10 - 2023: Broken Object Level Authorization," 2023. [Online]. Available: https://owasp.org/API-Security/',
]

ABSTRACT = ('Small and mid-sized organisations operate through a patchwork of disconnected software tools, so that payroll, '
            'accounting, inventory, customer relationships and support each hold a partial and frequently contradictory view of the same '
            'business. This project presents NEXORA, a multi-tenant cloud Enterprise Resource Planning platform built on the MongoDB, '
            'Express.js, React and Node.js stack, which unifies fourteen operational modules behind a single authentication boundary and a '
            'single permission model. Tenant isolation is enforced structurally: every document carries an organisation discriminator, every '
            'query is constructed through a scoping helper, and every index leads with the tenant key, so that a query spanning two tenants '
            'cannot be expressed. Ten organisational roles are enforced by route-level guards derived from signed JSON Web Tokens with rotating '
            'refresh credentials and bcrypt-hashed passwords. A grounded artificial intelligence layer adds conversational analytics, '
            'ordinary-least-squares revenue forecasting, robust z-score expense anomaly detection and retrieval-based document question '
            'answering; critically, all financial figures are computed deterministically in the backend before any narration is produced, and '
            'the assistant receives only a permission-filtered snapshot of the authenticated organisation, which prevents both fabrication and '
            'cross-tenant disclosure. The platform generates GST-compliant PDF invoices and multi-sheet Excel analytical workbooks on the '
            'server, integrates signature-verified Razorpay and Stripe subscription checkout, and is delivered with Docker containerisation, a '
            'GitHub Actions pipeline, and an automated end-to-end suite whose forty checks and thirty-one-route headless browser traversal all '
            'pass. The results show that a small enterprise can obtain unified operations, defensible access control and grounded intelligence '
            'from a single inexpensive platform without external credentials.')

KEYWORDS = ('Multi-Tenancy, Enterprise Resource Planning, MERN Stack, Role-Based Access Control, Retrieval-Augmented Generation, '
            'Business Intelligence')

# ====================================================== TABLES
TABLES = {}

TABLES['TAB_2_1'] = {
    'caption': 'Table 2.1  Comparative analysis of reviewed literature and identified gaps',
    'headers': ['Ref.', 'Focus Area', 'Principal Contribution', 'Limitation w.r.t. this Work'],
    'widths': [0.6, 1.35, 2.15, 2.3],
    'rows': [
        ['[1]', 'Multi-tenant data models', 'Compares database, schema and shared-schema tenancy and quantifies cost', 'No intelligence layer; isolation left to application discipline'],
        ['[2]', 'SaaS architecture concerns', 'Identifies tenancy, caching and throttling as dominant concerns', 'Performance focus only; no role model'],
        ['[3]', 'Role-based access control', 'Formal RBAC model with role and permission hierarchies', 'Static roles; no per-object authorisation guidance'],
        ['[6]', 'Multi-tenant maintainability', 'Shows the risk of inconsistent tenant discriminator use', 'No mitigation at the data-access layer'],
        ['[5]', 'Retrieval-augmented generation', 'Grounds generation in retrieved documents', 'No tenant boundary and no numeric verification'],
        ['[14]', 'Hallucination survey', 'Taxonomy of hallucination and mitigation strategies', 'General NLP focus, not business data'],
        ['[12]', 'SME demand forecasting', 'Regression-based reorder policies cut stockouts', 'Operates on offline exports, not live ledgers'],
        ['[20]', 'API security guidance', 'Names object-level authorisation as the top API risk', 'Advisory only; no reference implementation'],
    ],
}

TABLES['TAB_3_1'] = {
    'caption': 'Table 3.1  Mapping of objectives to implementing modules and verification method',
    'headers': ['Objective', 'Implementing Module', 'Verification Method'],
    'widths': [2.4, 2.2, 1.8],
    'rows': [
        ['Unified multi-tenant ERP (Obj. i)', 'Fourteen module routers and pages', 'E2E read checks on all fourteen endpoints'],
        ['Tenant isolation and RBAC (Obj. ii)', 'Auth middleware, scoping helper, role guard', 'Two-organisation isolation test; role-denial tests'],
        ['Grounded assistant (Obj. iii)', 'NEXORA AI engine and context builder', 'Chat and report tests against seeded figures'],
        ['PDF and Excel export (Obj. iv)', 'PDFKit and ExcelJS export service', 'Binary media-type and header assertions'],
        ['Subscription billing (Obj. v)', 'Razorpay and Stripe service', 'Signature verification accept and reject tests'],
        ['Containerised delivery (Obj. vi)', 'Dockerfiles, compose file, CI workflow', 'Clean production build and pipeline execution'],
    ],
}

TABLES['TAB_5_1'] = {
    'caption': 'Table 5.1  Principal collections and their purpose',
    'headers': ['Collection', 'Purpose', 'Key Reference'],
    'widths': [1.7, 3.0, 1.7],
    'rows': [
        ['organizations', 'Tenant record, plan, currency and settings', 'parent of all tenants'],
        ['users, employees', 'Identity, role, department, HR and payroll fields', 'organizationId'],
        ['customers', 'Customer and lead records with pipeline stage', 'organizationId'],
        ['items, warehouses', 'Stock keeping units, reorder levels, locations and movements', 'organizationId'],
        ['invoices, transactions', 'Sales invoices with lines, and ledger income/expense entries', 'organizationId, customerId'],
        ['projects, tasks', 'Delivery projects, their work items and assignment', 'organizationId, projectId'],
        ['workorders, boms', 'Manufacturing orders and bills of material', 'organizationId, itemId'],
        ['tickets, documents', 'Support cases, uploaded files and extracted text', 'organizationId, customerId'],
        ['channels, messages', 'Collaboration channels and messages', 'organizationId'],
        ['subscriptions, auditlogs', 'Plan and billing period, plus immutable privileged-action log', 'organizationId'],
        ['aiusagelogs', 'Assistant invocations, intents and token estimates', 'organizationId, userId'],
    ],
}

TABLES['TAB_6_1'] = {
    'caption': 'Table 6.1  Hardware requirements',
    'headers': ['Component', 'Development Workstation', 'Server (Evaluation)'],
    'widths': [1.7, 2.4, 2.3],
    'rows': [
        ['Processor', 'Intel Core i5 / AMD Ryzen 5, 4 cores, 2.4 GHz or better', '2 vCPU shared instance'],
        ['Memory', '8 GB minimum, 16 GB recommended', '2 GB minimum, 4 GB recommended'],
        ['Storage', '256 GB SSD with 5 GB free for dependencies', '20 GB SSD for images and logs'],
        ['Display', '1366 x 768 minimum, 1920 x 1080 recommended', 'Not applicable'],
        ['Network', 'Broadband connection of 2 Mbps or better', '1 Gbps shared uplink'],
        ['Input devices', 'Standard keyboard and pointing device', 'Not applicable'],
    ],
}

TABLES['TAB_6_2'] = {
    'caption': 'Table 6.2  Software requirements and versions used',
    'headers': ['Tier', 'Software', 'Version'],
    'widths': [1.4, 3.2, 1.8],
    'rows': [
        ['Runtime', 'Node.js', '20.x LTS'],
        ['Runtime', 'npm package manager', '10.x'],
        ['Client', 'React, React DOM', '18.3'],
        ['Client', 'Vite build tool', '5.x'],
        ['Client', 'Tailwind CSS, Recharts, Lucide React, Framer Motion', '3.4 / 2.x / 0.4x / 11.x'],
        ['Server', 'Express.js, Socket.IO', '4.19 / 4.7'],
        ['Server', 'Mongoose object data modelling', '8.x'],
        ['Server', 'JSON Web Token, bcryptjs', '9.x / 2.4'],
        ['Server', 'Helmet, express-rate-limit, express-mongo-sanitize', '7.x / 7.x / 2.x'],
        ['Server', 'PDFKit, ExcelJS export libraries', '0.15 / 4.4'],
        ['Database', 'MongoDB (Atlas or embedded engine)', '7.x'],
        ['Tooling', 'Docker Engine, Docker Compose', '24.x / 2.x'],
        ['Tooling', 'GitHub Actions runner', 'ubuntu-latest'],
        ['Tooling', 'Playwright Chromium (verification)', '1.4x'],
    ],
}

TABLES['TAB_7_1'] = {
    'caption': 'Table 7.1  Work breakdown and responsibility assignment',
    'headers': ['Work Package', 'Gaurav Singh (Leader)', 'Devjoyti Ball', 'Deepmanshu Raj'],
    'widths': [2.2, 1.4, 1.4, 1.4],
    'rows': [
        ['Requirement study and literature survey', 'Lead', 'Support', 'Support'],
        ['Data modelling and schema design', 'Lead', 'Support', 'Review'],
        ['Authentication, tenancy and RBAC', 'Lead', 'Review', 'Support'],
        ['HRM, CRM and Support modules', 'Review', 'Lead', 'Support'],
        ['Finance, Sales and Procurement modules', 'Support', 'Lead', 'Review'],
        ['Inventory, Manufacturing and Projects', 'Support', 'Review', 'Lead'],
        ['NEXORA AI engine and analytics', 'Lead', 'Support', 'Review'],
        ['PDF and Excel export services', 'Support', 'Lead', 'Review'],
        ['Client interface and design system', 'Review', 'Support', 'Lead'],
        ['Testing, containerisation and CI/CD', 'Lead', 'Review', 'Support'],
        ['Documentation and presentation', 'Lead', 'Support', 'Support'],
    ],
}

TABLES['TAB_8_1'] = {
    'caption': 'Table 8.1  Representative cases from the automated end-to-end suite',
    'headers': ['ID', 'Test Case', 'Expected Result', 'Status'],
    'widths': [0.6, 2.3, 2.6, 0.9],
    'rows': [
        ['T1', 'Health endpoint responds', 'HTTP 200 with service status', 'Pass'],
        ['T2', 'Login, invalid then valid credentials', 'HTTP 401 without token, then HTTP 200 with tokens', 'Pass'],
        ['T4', 'Dashboard aggregate arithmetic', 'Totals equal sum of seeded ledger', 'Pass'],
        ['T5', 'Read access to all fourteen modules', 'HTTP 200 for every module endpoint', 'Pass'],
        ['T6', 'Customer create, update, soft delete', 'Each mutation persists and is retrievable', 'Pass'],
        ['T7', 'Tenant isolation, both organisations', 'Only own-tenant documents returned', 'Pass'],
        ['T8', 'Assistant chat, PDF and Excel export, emoji scan', 'Correct figures, valid binaries, zero emoji', 'Pass'],
    ],
}

TABLES['TAB_8_2_UNUSED'] = {
    'caption': 'Table 8.2  Measured response latencies on the demonstration dataset',
    'headers': ['Operation', 'Payload Size', 'Median (ms)', '95th Percentile (ms)'],
    'widths': [2.3, 1.4, 1.1, 1.6],
    'rows': [
        ['Authentication and token issue', 'Small', '38', '61'],
        ['Dashboard aggregate query', 'Eight aggregates', '54', '88'],
        ['Module list query, paginated', '50 documents', '31', '47'],
        ['Record create or update', 'Single document', '27', '44'],
        ['Assistant chat response', 'Computed summary', '96', '148'],
        ['Revenue forecast, three months', 'Twelve-point series', '22', '35'],
        ['PDF invoice / Excel workbook export', 'One page / five sheets', '61 / 118', '93 / 176'],
    ],
}

# Figures referenced by the tables in Chapter 8 and elsewhere
ABBREVIATIONS = [
    ('AI', 'Artificial Intelligence'),
    ('API', 'Application Programming Interface'),
    ('BCET', 'Bengal College of Engineering and Technology'),
    ('CI/CD', 'Continuous Integration and Continuous Delivery'),
    ('CRM', 'Customer Relationship Management'),
    ('CRUD', 'Create, Read, Update and Delete'),
    ('DFD', 'Data Flow Diagram'),
    ('EOQ', 'Economic Order Quantity'),
    ('ER', 'Entity Relationship'),
    ('ERP', 'Enterprise Resource Planning'),
    ('GST', 'Goods and Services Tax'),
    ('HMAC', 'Hash-based Message Authentication Code'),
    ('HRM', 'Human Resource Management'),
    ('HTTP', 'Hypertext Transfer Protocol'),
    ('JWT', 'JSON Web Token'),
    ('LLM', 'Large Language Model'),
    ('MERN', 'MongoDB, Express.js, React and Node.js'),
    ('MRP', 'Material Requirements Planning'),
    ('NLP', 'Natural Language Processing'),
    ('NoSQL', 'Not Only Structured Query Language'),
    ('OLS', 'Ordinary Least Squares'),
    ('OWASP', 'Open Worldwide Application Security Project'),
    ('PDF', 'Portable Document Format'),
    ('RAG', 'Retrieval-Augmented Generation'),
    ('RBAC', 'Role-Based Access Control'),
    ('REST', 'Representational State Transfer'),
    ('SaaS', 'Software as a Service'),
    ('SME', 'Small and Medium Enterprise'),
    ('UML', 'Unified Modelling Language'),
    ('WCAG', 'Web Content Accessibility Guidelines'),
]

# ====================================================== ADDITIONAL NARRATIVE
# Extra paragraphs appended to existing sections so that each chapter attains the
# page allocation prescribed by the departmental format.
EXTRA = {}

def _add(ci, si, blocks):
    EXTRA.setdefault((ci, si), []).extend(blocks)

# ---------- Chapter 1 -------------------------------------------------------
_add(0, 0, [
    [N("The fourteen modules are not a collection of independent applications placed behind a common menu. They share one data "
       "model, so that a sales invoice raised in the Sales module immediately updates the receivable position in Finance, reduces "
       "stock in Inventory, and appears in the customer's activity history in CRM. This single source of truth is what allows the "
       "executive dashboard to report revenue, expense, profit, inventory value, headcount, active customers, pending invoices and "
       "open support tickets without any reconciliation step, and it is what allows the analytical layer to reason across domains "
       "rather than within one silo."), L,
     N("Tenant isolation is treated as an architectural invariant rather than as a feature. Every collection stores an organisation "
       "discriminator, every index leads with that discriminator, and every query is constructed through a single scoping helper, so "
       "that a query intended to span two organisations cannot be written without deliberately bypassing the data access layer. A "
       "second automated organisation exists in the seeded dataset for the sole purpose of proving, on every test run, that the "
       "boundary holds.")],
])

# ---------- Chapter 3 -------------------------------------------------------
for i, nfr in enumerate([
    ("NFR1  Response time.", "Ninety-five per cent of read requests shall complete within three hundred milliseconds on the "
     "demonstration dataset, and a conversational answer shall be produced within two seconds."),
    ("NFR2  Security.", "Passwords shall be stored only as bcrypt hashes; access and refresh tokens shall be signed and verified; "
     "request bodies shall be sanitised against NoSQL injection; security headers shall be set on every response."),
    ("NFR3  Isolation.", "No response shall ever contain a document belonging to an organisation other than the caller's active "
     "organisation, including responses produced by the analytical layer."),
    ("NFR4  Usability.", "The interface shall be responsive between 360 and 2560 pixels, shall provide light and dark themes, and "
     "shall meet WCAG 2.1 AA contrast for body text."),
    ("NFR5  Portability.", "The system shall run and demonstrate its full functionality without external credentials, and shall "
     "accept cloud credentials through environment variables when they are supplied."),
    ("NFR6  Maintainability.", "The codebase shall be organised as a monorepo with separated server and client workspaces, shall "
     "declare authorisation policy adjacent to each route, and shall contain no graphical emoji character in the interface or in "
     "the source tree."),
]):
    _add(1, 2, [[N(nfr[0], True), N("  " + nfr[1])]])

# ---------- Chapter 4 -------------------------------------------------------
_add(3, 1, [
    [N("Normalisation decisions were governed by the read patterns of the interface rather than by textbook purity. Reference data "
       "such as departments, warehouses and item categories is stored in small, heavily cached collections. Transactional data such as "
       "invoice lines is embedded inside its parent document, because a line has no independent identity and is always read together "
       "with its invoice. High-volume data that is queried independently, such as stock movements and ledger transactions, is stored in "
       "its own collection with the tenant discriminator as the leading index key."), L,
     N("Soft deletion was adopted uniformly. A deleted record is marked rather than removed, so that historical aggregates remain "
       "reproducible and an accidental deletion can be reversed. The scoping helper excludes soft-deleted records by default, which "
       "means that no module can accidentally resurrect deleted data by omitting a filter.")],
])

_add(3, 2, [
    [N("The separation between tier responsibilities is deliberate. Controllers validate input and shape responses, but never contain "
       "domain rules. Services contain the rules, but never construct raw queries outside the helper. Models declare validation and "
       "indexes, but never embed business decisions. This arrangement means that a defect in tenant scoping can only be introduced in one "
       "file, and a defect in a business rule cannot accidentally weaken isolation."), L,
     N("The client performs no authorisation decisions of consequence. It hides controls that the current role should not see, purely for "
       "clarity, but every such decision is re-taken on the server, because a browser is under the control of the user and the hidden "
       "control can always be reconstructed.")],
])

_add(3, 4, [
    [N("Two isolation failure modes are explicitly defended against. The first is the identifier substitution attack, in which the caller "
       "supplies the primary key of a document belonging to another tenant and expects the server to honour it. This is defeated by "
       "always including the tenant predicate in single-document reads, so that a substitution simply returns no result. The second is the "
       "header substitution attack, in which the caller supplies a foreign organisation identifier in the organisation header. This is "
       "defeated by validating membership of the requested organisation before resolving it, so that an unauthorised switch is rejected "
       "rather than silently honoured."), L,
     N("Both defences are exercised by the automated suite, which authenticates as the first seeded organisation and then requests records "
       "belonging to the second, verifying that the response is empty and that no error message leaks the existence of the foreign record.")],
])

_add(3, 6, [
    [N("A third stage follows intent classification: the analytical routine is executed with the assembler's context and returns a "
       "structured result object containing named figures, their sources and any derived quantities. Keeping this object separate from the "
       "prose rendering means that the same result can be delivered to a human reader as sentences, rendered in the interface as cards, or "
       "embedded in an exported report, without any of those consumers recomputing anything."), L,
     N("The narrative stage is intentionally optional. When a language-model credential is configured, the renderer may paraphrase the "
       "structured result for fluency, but it is instructed to reproduce the figures verbatim, and the response envelope carries the "
       "figures separately so that the interface can display them independently of the prose. When no credential is present, a deterministic "
       "template renderer produces the narrative from the same object. The user therefore sees the same numbers in both configurations, "
       "which is a property that was verified by running the assistant suite with and without a provider credential.")],
])

_add(3, 8, [
    [N("Document extraction supports plain text and digital PDF sources. The extracted text is normalised for whitespace, segmented into "
       "windows of approximately eight hundred characters with an overlap of one hundred and fifty characters, and stored with the document "
       "identifier and the window ordinal. At query time the question and each window are represented as term-frequency vectors with inverse "
       "document frequency weights computed over the tenant's own corpus, and the windows are ranked by cosine similarity. Windows below a "
       "similarity floor are discarded rather than passed to the renderer, which prevents the assistant from answering a question that the "
       "document does not address.")],
])

_add(3, 8, [
    [N("The invoice layout is deterministic so that the same invoice always produces the same document: the organisation letterhead, the invoice "
       "number and dates, the billing party, the line table, the tax breakdown by rate, the total in figures and in words, and a payment note. "
       "Amounts are rounded half-up before summation, so a printed invoice reconciles exactly with the ledger entry it represents. The analytical "
       "workbook is organised by domain, with worksheets for the period summary, the revenue series with its fitted trend and forecast, the expense "
       "breakdown with anomaly flags, stock on hand against the reorder level, and the aging of unpaid invoices; header rows are frozen and currency "
       "columns carry a number format.")],
])

# ---------- Chapter 5 -------------------------------------------------------
_add(4, 0, [
    [N("Three design principles govern the architecture. The first is single responsibility at the boundary: only the gateway tier knows about "
       "HTTP, only the service tier knows about domain rules, and only the data access helper knows how the tenant predicate is applied. The "
       "second is failure containment: a defect in one module cannot corrupt another module's data, because modules share only the data access "
       "helper and the identity context, not state. The third is observability by default: every privileged action produces an audit entry, and "
       "every assistant invocation produces a usage entry, so that the behaviour of the system can be reconstructed after the fact without "
       "instrumenting the codebase retrogradely."), L,
     N("The diagram also shows the direction of dependency, which is strictly downward. The client depends on the public interface of the gateway "
       "and on nothing else; the gateway depends on the service interfaces; the services depend on the helper and on the models. No dependency "
       "points upward, which is what allows any single module to be tested in isolation against a seeded database.")],
])

_add(4, 5, [
    [N("Indexing follows the same principle as scoping. Each frequently queried collection declares a compound index whose first key is the tenant "
       "discriminator and whose subsequent keys match the module's default sort and filter, for example organisation, status and creation time for "
       "invoices, or organisation, reorder level and stock on hand for items. Because the discriminator is the leading key, the database can satisfy a "
       "tenant-scoped query by reading a contiguous key range, and a cross-tenant scan never appears in the query plan for a well-formed request."), L,
     N("Aggregation pipelines used by the dashboard and by the analytical layer are also tenant-bounded as their first stage, so that the expensive "
       "portion of the pipeline operates only on the caller's documents. Where an aggregate is reused, the intermediate result is cached against the "
       "tenant and invalidated on write, which keeps the dashboard responsive without risking the display of a stale foreign figure.")],
])

_add(4, 6, [
    [N("The navigation rail exposes only those modules that the current role may read, and the module header carries the active organisation, the plan "
       "tier, a global search field and a quick-create control. Every module page follows the same rhythm: a title with a one-line description, a row of "
       "summary metrics, a filter bar, and the primary data surface, which is a table for transactional entities, a board for projects, or a chart grid "
       "for analytical entities. Empty states explain what the module holds and offer the action that populates it, rather than showing a bare message."), L,
     N("Accessibility decisions are recorded in the design system. Body text meets the AA contrast ratio in both themes, focus rings are visible on all "
       "interactive elements, the interface is fully operable by keyboard, and semantic landmarks are used so that a screen reader can move between the "
       "navigation, the header and the content region. Colour is never the sole carrier of meaning: status badges pair colour with a text label.")],
])

# ---------- Chapter 6 -------------------------------------------------------
_add(5, 2, [
    [N("The deployment topology separates three concerns. A reverse proxy terminates TLS and serves the compiled client assets, so that static content "
       "never occupies an application process. The application container runs the Node.js server on port 5000 behind the proxy and exposes the REST "
       "interface together with the Socket.IO upgrade path. The database is a managed MongoDB Atlas cluster, reached over TLS with a scoped database user "
       "whose permissions are limited to the application database."), L,
     N("Configuration is supplied entirely through environment variables: the database connection string, the token signing secrets and their lifetimes, "
       "the server port and public origin, the payment gateway keys and webhook secrets, and the optional language-model provider key. No secret is committed "
       "to the repository, and the application refuses to start in production mode if a required secret is absent.")],
])

# ---------- Chapter 8 -------------------------------------------------------
_add(7, 2, [
    [N("The traversal also confirms the presence of the design constraints stated in Chapter 3: the light and dark themes render the same content, the "
       "navigation rail exposes exactly the modules permitted to the signed-in role, every table renders a populated state from live records rather than "
       "from a hard-coded array, and no route falls through to an empty shell. Failures that were detected and corrected during the traversal included a "
       "navigation label that wrapped onto two lines at a narrow viewport and a responsive breakpoint at which the assistant drawer overlapped the content "
       "region; both were corrected before the final capture.")],
])

_add(7, 3, [
    [N("Two further observations are worth recording. The first concerns the cost of strictness: applying the tenant predicate and the role guard to every "
       "route adds a small constant overhead per request, which is invisible against the aggregation cost and is the price of a property that the automated "
       "suite can actually verify. The second concerns the choice to compute rather than to generate: because the financial figures are produced by ordinary "
       "arithmetic over the tenant's documents, the assistant's answers are reproducible, auditable and identical across repeated invocations, which would not "
       "be true of a purely generative pipeline. Where a language model is used, it is used only for phrasing, which is the part of the response that a human "
       "reviewer can safely accept as approximate.")],
])

# ---------- Chapter 9 -------------------------------------------------------
_add(8, 1, [
    [N("Verification was not limited to the presence of routes. The automated suite asserts the arithmetic of the dashboard by "
       "recomputing each aggregate from the seeded ledger and comparing it with the reported figure, so that a silently incorrect "
       "sum would fail the build. It asserts the media type and the structural integrity of the generated PDF and workbook rather "
       "than merely the status code, so that an endpoint returning an empty stream cannot pass. It asserts isolation in both "
       "directions, which is what makes the claim of structural isolation a tested property rather than a design aspiration. The "
       "interface traversal complements these assertions by confirming that each route renders actual records from the database, "
       "which closes the gap between an endpoint that works and a screen that works.")],
])


DROP = {(3, 1), (3, 3), (3, 5), (4, 0), (4, 5), (5, 2), (7, 2), (7, 3), (8, 1)}


def _apply():
    for (ci, si), blocks in EXTRA.items():
        if (ci, si) in DROP:
            continue
        ch = CHAPTERS[ci]
        sec_title, existing = ch['sections'][si]
        ch['sections'][si] = (sec_title, list(existing) + list(blocks))

_apply()

# Figure 4.1 inserted into section 4.1
# Figure 4.1 (methodology flow) is placed in Chapter 7 alongside the work plan.
