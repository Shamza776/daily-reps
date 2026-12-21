// Learning material: reading links, hints and quiz questions.
// LEARN has one entry per themed week in plan.js (same order), then one for the final review.
//   read:  [title, url] links for the week
//   hints: one hint per day, matching the 5 build tasks of that week
//   quiz:  one question per day, as [question, [options], index of correct option, explanation]
// CODE_HINTS: a nudge for each LeetCode problem, without giving the answer away.
// TALK_TIPS: how to structure an answer, by question type.
window.LEARN=[
{read:[
["Claude docs: prompt engineering overview","https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview"],
["Prompting Guide: techniques","https://www.promptingguide.ai/techniques"],
["OpenAI: prompt engineering guide","https://developers.openai.com/api/docs/guides/prompt-engineering"],
["Pydantic: models","https://docs.pydantic.dev/latest/concepts/models/"]],
hints:[
"Make a venv first (python3 -m venv .venv), put the API key in a .env file and load it with python-dotenv. Time the call with time.perf_counter() and read token counts from the response's usage field.",
"Pick one task with a clear right answer, like pulling dates out of emails. Run each prompt style on the same 5 inputs and keep the outputs side by side in a table.",
"Define a Pydantic model for the shape you want, ask for JSON only, then call Model.model_validate_json(). On a ValidationError, send the error back to the model and ask it to fix the JSON. Cap it at 2 retries.",
"Keep the conversation as a list of {role, content} messages and append each turn. Print text as it streams in. Drop or summarise the oldest turns when the token count gets close to your limit.",
"Use argparse for the CLI and requests plus BeautifulSoup to fetch URLs. Long texts need chunking: summarise each chunk, then summarise the summaries. The README should show one example run."],
quiz:[
["What does few-shot prompting mean?",["Asking the model to answer in few words","Including a few worked examples in the prompt","Calling the model a few times and voting","Using a smaller model"],1,"Few-shot prompting puts input and output examples in the prompt, so the model copies the pattern."],
["Raising the temperature generally makes output…",["More random and varied","Shorter","More accurate","Cheaper"],0,"Temperature scales the probabilities when sampling tokens. Higher values flatten them, so you get more varied output."],
["Why validate LLM JSON output with a schema?",["It makes the call faster","Models can return malformed or incomplete JSON","It reduces token cost","APIs require it"],1,"Even with JSON mode, fields can be missing or have the wrong type. A schema catches this before your code breaks."],
["What do LLM APIs usually charge for?",["Requests per minute","Input and output tokens","Characters typed","Seconds of compute"],1,"Pricing is per token, usually with different rates for input and output tokens."],
["What's the main benefit of streaming a response?",["Lower total cost","Better answers","The user sees text sooner","Longer context"],2,"The total time is about the same, but the first words appear almost at once, so the app feels faster."]]},
{read:[
["Anthropic: contextual retrieval","https://www.anthropic.com/news/contextual-retrieval"],
["Pinecone: chunking strategies","https://www.pinecone.io/learn/chunking-strategies/"],
["Chroma docs","https://docs.trychroma.com/"],
["The original RAG paper (Lewis et al., 2020)","https://arxiv.org/abs/2005.11401"]],
hints:[
"Use sentence-transformers (all-MiniLM-L6-v2) so it runs free on your laptop. Normalise the vectors, and then cosine similarity is just a dot product: scores = E @ q.",
"Use a long Markdown or PDF document. For each strategy, print the number of chunks, their average length and one chunk that got cut badly. Overlap helps when sentences get split.",
"Store metadata (source file, heading, position) with every chunk, because you'll need it for citations. Persist the store to disk so you don't re-embed on every run.",
"Number the retrieved chunks in the prompt ([1], [2]…) and tell the model to cite them and to say 'I don't know' if they don't contain the answer. Print the chunks so you can see what it saw.",
"Streamlit is the quickest route: a file uploader, a chat input and st.write for the answer and its sources. Add a screenshot or GIF to the README."],
quiz:[
["What is an embedding?",["A compressed copy of a file","A vector of numbers that captures meaning","A type of database index","A prompt template"],1,"Embeddings map text to vectors, so texts with similar meanings end up close together."],
["Why split documents into chunks for RAG?",["To save disk space","So retrieval returns focused passages that fit in the prompt","Because embeddings only work on single words","To encrypt them"],1,"Smaller chunks give more precise matches and leave room in the context window for several sources."],
["Cosine similarity measures…",["The angle between two vectors","The distance between two files","How many words two texts share","Token count"],0,"It compares direction, not length. A value of 1 means the vectors point the same way."],
["What does chunk overlap help with?",["Speed","Keeping ideas that cross a chunk boundary","Cost","Model accuracy on maths"],1,"Repeating a little text between neighbouring chunks keeps a sentence or idea whole in at least one of them."],
["The 'R' in RAG stands for…",["Reasoning","Retrieval","Ranking","Recursion"],1,"Retrieval-augmented generation: retrieve relevant text first, then generate an answer grounded in it."]]},
{read:[
["Hamel Husain: Your AI product needs evals","https://hamel.dev/blog/posts/evals/"],
["Eugene Yan: patterns for building LLM systems","https://eugeneyan.com/writing/llm-patterns/"],
["Ragas docs","https://docs.ragas.io/"],
["Claude docs: create strong empirical evaluations","https://platform.claude.com/docs/en/test-and-evaluate/develop-tests"]],
hints:[
"Write questions real users would ask, including a few that the docs can't answer. For each one, store the expected answer and the chunk IDs that contain it. A CSV or JSONL file is fine.",
"Recall@k: was a correct chunk anywhere in the top k? MRR: 1 divided by the rank of the first correct chunk, averaged. Try rank_bm25 for keyword search and merge both result lists.",
"Give the judge a short rubric and ask for a score plus a one-line reason. Label 20 answers yourself and count how often the judge agrees with you before you trust it.",
"Add trick questions whose answers aren't in your documents, and count how often the app makes something up. A stricter system prompt and required citations usually lower that number.",
"A small table works best: metric, before, after, and what changed. Readers and interviewers love real numbers."],
quiz:[
["Recall@5 measures…",["Whether a relevant item appears in the top 5 results","Accuracy of the 5th answer","Latency at the 95th percentile","How many tokens are used"],0,"It's the share of queries where at least one correct document is in the top 5 results."],
["What's the biggest risk of using an LLM as a judge?",["It's too slow","Its scores may not match human judgement","It can't read JSON","It needs a GPU"],1,"Judges have biases, such as favouring longer answers, so check them against human labels first."],
["What is a golden dataset?",["Training data for fine-tuning","A fixed set of inputs with known good outputs for testing","The most expensive model","A cached set of responses"],1,"It's your test set. Run it on every change so you can see whether things got better or worse."],
["BM25 is…",["A neural embedding model","A keyword-based ranking function","A GPU type","An LLM benchmark"],1,"BM25 scores documents by keyword matches. Hybrid search combines it with embeddings."],
["Asking the model to cite its sources mainly helps…",["Speed","Grounding and checking answers","Lower cost","Longer answers"],1,"Citations tie claims to retrieved text, so both the model and the user can check them."]]},
{read:[
["Anthropic: building effective agents","https://www.anthropic.com/engineering/building-effective-agents"],
["Model Context Protocol: introduction","https://modelcontextprotocol.io/introduction"],
["Claude docs: tool use","https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview"],
["OWASP Top 10 for LLM applications","https://genai.owasp.org/llm-top-10/"]],
hints:[
"Describe each tool with a JSON schema and a clear description, because the model chooses tools by reading those. When it asks for a tool, run your Python function and send the result back as a tool result message.",
"The loop: call the model, run any tool calls, append the results, and repeat until the model answers without a tool call or you hit max_steps. Log every step so you can follow its reasoning.",
"Start from an official MCP SDK example and expose one simple tool, such as searching your notes folder. Test it with an MCP client like Claude Desktop or the MCP Inspector.",
"Try putting 'ignore previous instructions…' inside a document the agent reads. Defences: keep tool permissions narrow, validate tool arguments, and ask the user before anything destructive.",
"Pick a boring chore you really do, like sorting downloads or drafting weekly notes. The demo video should show the agent working and one case where it handles a failure."],
quiz:[
["In function calling, who actually runs the tool?",["The model","Your code","The API provider","The user"],1,"The model only asks for a tool call with arguments. Your code runs it and sends back the result."],
["Why give an agent loop a maximum number of steps?",["To save memory","To stop runaway loops and costs","Because APIs require it","To improve accuracy"],1,"Agents can get stuck repeating actions. A step limit bounds cost and time."],
["What does MCP standardise?",["Model training","How apps connect models to tools and data","Prompt formats","GPU scheduling"],1,"The Model Context Protocol is a standard way for AI apps to talk to tool and data servers."],
["Prompt injection is when…",["A user types too fast","Untrusted text contains instructions the model follows","The prompt is too long","The model refuses"],1,"Text from web pages, emails or files can carry hidden instructions. Treat it as data, not commands."],
["Anthropic's advice on agents is to start with…",["The most complex multi-agent setup","The simplest workflow that works","Fine-tuning","A custom model"],1,"Simple, composable patterns beat complex frameworks. Add autonomy only when it clearly helps."]]},
{read:[
["The Illustrated Transformer (Jay Alammar)","https://jalammar.github.io/illustrated-transformer/"],
["Attention Is All You Need (paper)","https://arxiv.org/abs/1706.03762"],
["Karpathy: Let's build GPT from scratch (video)","https://www.youtube.com/watch?v=kCc8FmEb1nY"],
["Karpathy: nanoGPT","https://github.com/karpathy/nanoGPT"]],
hints:[
"Attention(Q,K,V) = softmax(QKᵀ / √d) V. Build it with tiny matrices (3 tokens, d=4) and print every step. Then add a causal mask by setting future positions to -inf before the softmax.",
"BPE starts from characters and keeps merging the most frequent adjacent pair. Implement 10 merges by hand on a short text, then compare with the tiktoken or Hugging Face tokenizers library.",
"Go block by block: embeddings, attention, MLP, layer norm, residual connections. Write a one-line comment for each class explaining why it's there.",
"Use a small tabular dataset, such as scikit-learn's breast cancer data. Plot training and validation scores as model complexity grows to see overfitting happen.",
"Explain it like you're teaching yourself from 3 months ago. Diagrams and a small worked example beat long text."],
quiz:[
["Why divide by √d in scaled dot-product attention?",["To save memory","To keep the softmax from saturating as dimensions grow","To normalise the output length","It's a typo in the paper"],1,"Large dot products push the softmax towards one-hot, which makes gradients tiny. Scaling keeps them in a good range."],
["Self-attention costs grow with sequence length n as…",["n","n log n","n²","2ⁿ"],2,"Every token attends to every other token, so the cost is quadratic."],
["What does a causal mask do?",["Hides padding","Stops tokens from attending to future tokens","Removes stop words","Speeds up training"],1,"In GPT-style models each token may only look at earlier tokens, so it can't peek at the answer."],
["Overfitting shows up as…",["High training and validation error","Low training error, high validation error","Slow training","Low accuracy everywhere"],1,"The model memorises the training data but doesn't generalise to new data."],
["Precision answers which question?",["Of the items I flagged, how many were right?","Of all the right items, how many did I find?","How fast is the model?","How many classes are there?"],0,"Precision is about how pure your positives are. Recall is about how many of the positives you found."]]},
{read:[
["LoRA paper (Hu et al., 2021)","https://arxiv.org/abs/2106.09685"],
["Hugging Face PEFT docs","https://huggingface.co/docs/peft/index"],
["vLLM docs","https://docs.vllm.ai/"],
["Ollama","https://ollama.com/"]],
hints:[
"A simple rule: prompt first, add RAG when the model lacks knowledge, fine-tune when you need a consistent style or format, or a smaller and cheaper model. Give one example for each.",
"Use a consistent format (instruction, input, output), remove duplicates and check 20 examples by hand. Hold out 10% for evaluation.",
"Free Colab GPUs can fine-tune 1B to 3B parameter models with LoRA. Keep a fixed set of prompts and compare base and fine-tuned outputs side by side.",
"Ollama is the easiest way to serve a model on a laptop. Measure tokens per second and try a 4-bit quantized version. Note anything that got worse.",
"The README should say what you fine-tuned, on what data, how you evaluated it and how to run it. Upload adapters to the Hugging Face Hub instead of committing large files."],
quiz:[
["What does LoRA train?",["All of the model's weights","Small low-rank matrices added to some layers","Only the tokenizer","The embeddings only"],1,"LoRA freezes the base model and learns small adapter matrices, which needs far less memory."],
["When is fine-tuning a better fit than RAG?",["The model needs today's news","You need a consistent style or output format","Your documents change daily","You need citations"],1,"Fine-tuning shapes behaviour and format. RAG is better for fresh or private knowledge."],
["What does quantization trade away?",["Speed for memory","A little quality for lower memory use and faster inference","Accuracy for longer context","Nothing"],1,"Lower-precision weights use less memory and run faster, with a small quality loss."],
["What does vLLM mainly improve?",["Training speed","Serving throughput with efficient memory management","Tokenization","Data cleaning"],1,"vLLM uses PagedAttention and continuous batching to serve many requests efficiently."],
["Why hold out part of your dataset?",["To save compute","To evaluate on examples the model hasn't seen","To make training faster","APIs require it"],1,"Testing on training examples hides overfitting. Held-out data shows whether the model generalises."]]},
{read:[
["Chip Huyen: Building LLM applications for production","https://huyenchip.com/2023/04/11/llm-engineering.html"],
["Langfuse docs: tracing and evals","https://langfuse.com/docs"],
["System Design Primer","https://github.com/donnemartin/system-design-primer"],
["Eugene Yan: patterns for building LLM systems","https://eugeneyan.com/writing/llm-patterns/"]],
hints:[
"Log every call with: prompt version, model, input and output tokens, latency, cost and a request ID. A free tracing tool like Langfuse, or a simple SQLite table, is enough.",
"Keep prompts in files with version names, not hard-coded strings. Run both versions on the same eval set and compare scores and cost, not just how they feel.",
"Structure: requirements, rough numbers (users, requests per second), components, data flow, then trade-offs. Mention caching, rate limits, a fallback model and what to do when the LLM is down.",
"Common answers: a cache for repeated questions, smaller models for easy queries, per-user rate limits, redacting emails and phone numbers before logging, and retries with backoff.",
"Use one diagram per design and practise talking through it out loud in 10 minutes. Timing yourself matters."],
quiz:[
["What's a good first step in an AI system design interview?",["Pick a model","Clarify requirements and scale","Draw the database schema","Write code"],1,"Ask about users, traffic, latency and quality needs before choosing components."],
["Caching LLM responses works best for…",["Unique creative prompts","Repeated or very similar questions","Streaming chats","Fine-tuning"],1,"Exact or semantic caching lets common questions skip a model call entirely."],
["A model fallback means…",["Using an older prompt","Switching to another model when the main one fails or is slow","Lowering the temperature","Retrying forever"],1,"If the primary provider errors or times out, routing to a backup keeps the app working."],
["Why version your prompts?",["To save tokens","So you can compare, roll back and know which prompt produced which output","APIs require it","For speed"],1,"Prompts are code. Versioning makes changes testable and reversible."],
["PII redaction protects…",["Model weights","Personal data such as emails and phone numbers in logs and prompts","GPU memory","API keys only"],1,"Removing personal data before logging or sending it reduces privacy and compliance risk."]]},
{read:[
["Claude docs: vision","https://platform.claude.com/docs/en/build-with-claude/vision"],
["OpenAI Whisper (speech to text)","https://github.com/openai/whisper"],
["Hugging Face audio course","https://huggingface.co/learn/audio-course"],
["Hugging Face: vision language models explained","https://huggingface.co/blog/vlms"]],
hints:[
"Send the image as base64 with a Pydantic schema for the fields you want, such as merchant, date and total. Test it on 5 different receipts, including a blurry one.",
"Try pypdf or pdfplumber for text first, then send page images to a vision model for tables and charts. Compare what each one misses.",
"Whisper or faster-whisper runs locally. Record a 2-minute voice note, transcribe it, then ask an LLM for a summary and action items as JSON.",
"Time each stage: speech to text, LLM (time to first token) and text to speech. Streaming each stage into the next is how real voice assistants feel fast.",
"Streamlit's file uploader handles both images and PDFs. Show the extracted text next to the answer so users can check it."],
quiz:[
["How do most APIs accept images?",["As a file path on your laptop","As base64 data or a URL in the message","Only as text descriptions","Through a separate vision API only"],1,"Images go into the message content as base64 or a URL, next to the text."],
["What makes a voice assistant feel slow?",["Using English","The total delay of speech to text, LLM and text to speech","Too many tools","Short answers"],1,"Each stage adds delay, so streaming between stages is key."],
["What does OCR do?",["Translates languages","Turns text in images into machine-readable text","Compresses images","Detects faces"],1,"Optical character recognition reads printed or handwritten text from images."],
["Whisper is a model for…",["Image generation","Speech recognition","Embeddings","Code completion"],1,"Whisper is OpenAI's open-source speech-to-text model."],
["Why might a vision model beat plain PDF text extraction?",["It's cheaper","It understands layouts, tables and charts","It's always faster","It needs no API"],1,"Text extraction loses layout. Vision models see the page as a whole."]]},
{read:[
["FastAPI tutorial","https://fastapi.tiangolo.com/tutorial/"],
["Docker: get started","https://docs.docker.com/get-started/"],
["GitHub Actions: building and testing Python","https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-python"],
["The Twelve-Factor App","https://12factor.net/"]],
hints:[
"Define Pydantic request and response models, then add one POST endpoint. FastAPI writes the interactive docs at /docs for you, which is great for demos.",
"Start from a python:3.12-slim image, copy requirements.txt first so Docker can cache the install, and read secrets from environment variables. Add a /health endpoint.",
"A workflow that runs pytest and then your eval script. Fail the job if the score drops below a threshold. Store the API key as a repository secret.",
"Render and Fly.io both deploy from a Dockerfile. Set secrets in their dashboard, never in code. Add simple per-IP rate limiting so one user can't run up your bill.",
"Put the live URL at the top of the README with a screenshot, and list the exact deploy commands."],
quiz:[
["Why copy requirements.txt before the rest of the code in a Dockerfile?",["It's required","So Docker caches the dependency install layer","To make the image smaller","For security"],1,"If only your code changes, Docker reuses the cached dependency layer and builds much faster."],
["Where should API keys live in production?",["In the code","In environment variables or a secrets manager","In the README","In the Docker image"],1,"Keep secrets out of code and images, and inject them at runtime."],
["What is a health check endpoint for?",["SEO","Letting the platform know the service is up","Logging users in","Caching"],1,"Platforms ping it to decide whether to restart a container or send it traffic."],
["Running evals in CI helps you…",["Deploy faster","Catch quality regressions before they ship","Save tokens","Avoid writing tests"],1,"A drop in eval scores fails the build, just like a failing unit test."],
["What does rate limiting protect against?",["Bugs","Abuse and runaway costs","Slow networks","Model drift"],1,"It caps how many requests one user can make, which protects your bill and uptime."]]},
{read:[
["HyDE paper: Precise zero-shot dense retrieval","https://arxiv.org/abs/2212.10496"],
["Lilian Weng: LLM-powered autonomous agents","https://lilianweng.github.io/posts/2023-06-23-agent/"],
["LangGraph docs","https://langchain-ai.github.io/langgraph/"],
["Anthropic: how we built our multi-agent research system","https://www.anthropic.com/engineering/multi-agent-research-system"]],
hints:[
"HyDE: ask the model to write a hypothetical answer, embed that and search with it. Compare recall@k with and without it on your golden set.",
"Short-term memory: a running summary of the conversation. Long-term memory: facts extracted after each session and stored as embeddings. Retrieve the top few at the start of each turn.",
"Give each agent a narrow role and a clear output format. The planner should produce a list of sub-tasks, and the writer should only see the researcher's notes. Log every handoff.",
"Write a cheap classifier prompt, or use simple rules, to label questions easy or hard. Track the cost and quality of each route on your eval set.",
"Show the plan, the sources and the final report in the UI. Interviewers love seeing an agent's steps."],
quiz:[
["HyDE improves retrieval by…",["Using a bigger index","Searching with an embedding of a generated hypothetical answer","Removing stop words","Re-ranking with BM25"],1,"A hypothetical answer is often closer in meaning to real answers than a short question is."],
["What is a common risk of multi-agent systems?",["They're always cheaper","More cost, latency and errors piling up across handoffs","They can't use tools","They need fine-tuning"],1,"Every handoff can lose context or add mistakes, and each agent adds calls."],
["Long-term memory for agents is usually stored…",["In the model weights","In an external store such as a vector database","In the system prompt only","In browser cookies"],1,"Facts are saved outside the model and retrieved when they're relevant."],
["Model routing means…",["Sending traffic through a VPN","Choosing a model per request based on difficulty or cost","Load balancing GPUs","Retrying failed calls"],1,"Easy requests go to small, cheap models and hard ones to stronger models."],
["Query rewriting helps most when…",["Questions are vague or use different words from the docs","Documents are tiny","You use BM25 only","The model is fine-tuned"],0,"Rewriting bridges the gap between how users ask and how documents are written."]]},
{read:[
["Tech Interview Handbook: behavioral interviews","https://www.techinterviewhandbook.org/behavioral-interview/"],
["NeetCode roadmap","https://neetcode.io/roadmap"],
["GitHub: managing your profile README","https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme"],
["Anthropic: building effective agents","https://www.anthropic.com/engineering/building-effective-agents"]],
hints:[
"Choose a problem you or someone you know really has. The spec should cover the user, the inputs, the outputs, what 'good' means and how you'll measure it.",
"Reuse your RAG and agent code from earlier weeks. Get the whole path working end to end with simple parts first, then improve the weakest one.",
"Add your eval set, tracing and a clean Streamlit or web UI. Put the key numbers (quality, latency, cost) on the screen or in the README.",
"Pin your 3 best repos and give each a README with a demo GIF. On your CV, write impact with numbers, such as 'raised answer accuracy from 62% to 81% with hybrid search'.",
"Record a 2 to 3 minute demo: the problem, a live run and the results. Then apply to 5 roles that match what you built."],
quiz:[
["STAR stands for…",["Skills, Tools, Actions, Results","Situation, Task, Action, Result","Story, Theme, Answer, Review","Start, Try, Adjust, Repeat"],1,"Use STAR to structure behavioral answers so they stay focused and end with a result."],
["Which CV line is strongest?",["Worked on a RAG app","Built a RAG app that raised answer accuracy from 62% to 81%","Familiar with LLMs","Passionate about AI"],1,"Specific actions with measurable results stand out."],
["In a behavioral answer, most of your time should go on…",["The situation","Your own actions and decisions","The team's work","The company background"],1,"Interviewers want to hear what you did and why."],
["What makes a capstone convincing to hiring managers?",["Using the newest framework","A real problem, a working demo and measured results","The number of features","A long README"],1,"Evidence that you can ship and measure beats a long feature list."],
["When you're stuck in a coding interview, you should…",["Stay silent until you solve it","Talk through your thinking and try a brute force first","Ask for the answer","Switch languages"],1,"Interviewers assess how you think. A working brute force followed by improvements is a strong path."]]},
// Final review
{read:[
["Tech Interview Handbook: behavioral interviews","https://www.techinterviewhandbook.org/behavioral-interview/"],
["NeetCode roadmap","https://neetcode.io/roadmap"],
["System Design Primer","https://github.com/donnemartin/system-design-primer"]],
hints:[
"Reread your journal for your weakest week, close it, and rebuild the core piece from memory in under an hour. Note what you had to look up.",
"Do it in one sitting with a timer: 45 minutes of coding, then 30 minutes of system design out loud. Write down where you got stuck.",
"Record yourself on your phone, answering each question in under 2 minutes. Watch for filler words, rambling and missing results.",
"Pick the pattern with the most misses in your journal. Do the problems without hints, then compare with a clean solution.",
"Share what you built, what you learned and your numbers. Tag the repo link. Then pick your next 60-day focus."],
quiz:[
["Which week's topic does recall@k belong to?",["Agents","Evals","Fine-tuning","Multimodal"],1,"Recall@k is a retrieval metric from the evals week."],
["Which technique trains small adapter matrices?",["RAG","LoRA","HyDE","BM25"],1,"LoRA adds and trains low-rank adapters while the base model stays frozen."],
["What's the best defence against prompt injection in an agent?",["A longer system prompt","Narrow tool permissions and confirmation for risky actions","A higher temperature","A bigger model"],1,"Limit what the agent can do, and keep a human in the loop for anything destructive."],
["In RAG, citations are mainly there for…",["Grounding and checking answers","Speed","Lower cost","Style"],0,"They let users and evaluators check every claim against its source."],
["You can't solve a coding problem in time. What's the best move?",["Give up","Explain the brute force, its complexity and how you'd improve it","Write random code","Stay silent"],1,"Clear reasoning and a working baseline still score well."]]}
];

window.CODE_HINTS={
"Two Sum":"Store each number's index in a hash map. For every number, check whether target minus it is already in the map.",
"Valid Anagram":"Count characters in both strings, using a Counter or an array of 26, and compare.",
"Group Anagrams":"Anagrams share the same sorted string, or the same 26-letter count tuple. Use that as a dictionary key.",
"Top K Frequent Elements":"Count with a hash map, then use bucket sort by frequency for O(n), or a heap of size k.",
"Product of Array Except Self":"Build prefix products from the left and suffix products from the right, without using division.",
"Valid Palindrome":"Two pointers moving inwards, skipping characters that aren't letters or digits and comparing in lowercase.",
"3Sum":"Sort first. Fix one number, then use two pointers on the rest. Skip duplicates.",
"Container With Most Water":"Start the pointers at both ends and always move the shorter side inwards.",
"Longest Substring Without Repeating Characters":"Sliding window with a set or a last-seen index map. Shrink from the left when you see a repeat.",
"Minimum Window Substring":"Expand the right edge until every needed character is covered, then shrink the left edge while it stays valid.",
"Valid Parentheses":"Push opening brackets onto a stack. Each closing bracket must match the top of the stack.",
"Daily Temperatures":"Use a monotonic stack of indices waiting for a warmer day. Pop while today is warmer.",
"Binary Search":"Keep lo and hi, take mid = (lo + hi) // 2, and discard the half that can't contain the target.",
"Koko Eating Bananas":"Binary search on the answer, the eating speed, checking whether each speed finishes within h hours.",
"Find Minimum in Rotated Sorted Array":"Compare mid with the right end to work out which half is sorted. The minimum is in the other half.",
"Reverse Linked List":"Walk the list keeping prev, curr and next, and point each node backwards.",
"Merge Two Sorted Lists":"Use a dummy head and always attach the smaller of the two current nodes.",
"Invert Binary Tree":"Recursively swap the left and right children of every node.",
"Maximum Depth of Binary Tree":"Depth is 1 plus the maximum depth of the left and right subtrees.",
"Binary Tree Level Order Traversal":"Breadth-first search with a queue. Process one level at a time using the queue's length.",
"Number of Islands":"Loop over the grid. On land, count an island and flood-fill it with DFS or BFS so you don't count it again.",
"Clone Graph":"DFS or BFS with a map from original nodes to their clones, so each node is created only once.",
"Max Area of Island":"Same as Number of Islands, but have the flood fill return the size it covered.",
"Course Schedule":"It's cycle detection in a directed graph. Use topological sort (Kahn's algorithm) or DFS with three colours.",
"Rotting Oranges":"Multi-source BFS: start with every rotten orange in the queue, and count the levels.",
"Kth Largest Element in an Array":"Keep a min-heap of size k. The top is the answer. Quickselect is the O(n) average follow-up.",
"K Closest Points to Origin":"A max-heap of size k on squared distance. No square root is needed.",
"Task Scheduler":"The most frequent task sets the frame: (maxCount - 1) × (n + 1) + the number of tasks with maxCount. Take the larger of that and the task count.",
"Merge Intervals":"Sort by start time, then merge each interval into the last one if they overlap.",
"Non-overlapping Intervals":"Greedy: sort by end time and keep the interval that ends earliest. Count how many you remove.",
"Climbing Stairs":"ways(n) = ways(n-1) + ways(n-2). It's Fibonacci.",
"House Robber":"For each house, choose max(rob it plus the best from two houses back, skip it).",
"Coin Change":"dp[a] = the fewest coins to make amount a. Try every coin: dp[a] = min(dp[a - c] + 1).",
"Longest Increasing Subsequence":"O(n²) DP first. The O(n log n) follow-up uses binary search on the smallest possible tails.",
"Word Break":"dp[i] is true if some earlier dp[j] is true and s[j:i] is a dictionary word.",
"Subsets":"Backtracking: at each index, either include the number or don't.",
"Permutations":"Backtracking with a used[] array, or by swapping elements in place.",
"Combination Sum":"Backtrack from the current index so a number can be reused. Stop when the remaining target goes below 0.",
"Generate Parentheses":"Add '(' while the open count is below n, and ')' while the close count is below the open count.",
"N-Queens":"Place one queen per row. Track used columns and both diagonals (r+c and r-c) in sets.",
"Maximum Subarray":"Kadane's algorithm: either extend the current subarray or start fresh at this number.",
"Jump Game":"Track the furthest index you can reach. If you're ever past it, return false.",
"Gas Station":"If total gas is at least total cost there's an answer. Reset the start whenever the running tank drops below 0.",
"Hand of Straights":"Count the cards and always start a group from the smallest card left.",
"Partition Labels":"Record each letter's last position, then extend the current part until you reach that end.",
"Network Delay Time":"Dijkstra from the source node. The answer is the largest shortest distance.",
"Redundant Connection":"Union-find: the first edge that joins two nodes already in the same set is the answer.",
"Cheapest Flights Within K Stops":"Bellman-Ford for k+1 rounds, copying the distance array each round. BFS by stops also works.",
"Min Cost to Connect All Points":"A minimum spanning tree with Prim's algorithm (a heap) or Kruskal's (sorted edges plus union-find).",
"Word Ladder":"BFS where neighbours differ by one letter. Wildcard patterns such as h*t make finding them fast.",
"LRU Cache":"A hash map plus a doubly linked list, or Python's OrderedDict with move_to_end.",
"Merge k Sorted Lists":"Put the head of each list in a min-heap and pop the smallest each time.",
"Trapping Rain Water":"Two pointers that track the left max and right max. Water at each spot is min(maxes) minus its height.",
"Word Search":"DFS from every cell, marking cells as visited during the path and unmarking them as you backtrack.",
"Implement Trie (Prefix Tree)":"Each node has a children map and an is_end flag. Insert and search walk character by character."
};

window.TALK_TIPS={
Behavioral:"Use STAR: Situation (1 sentence), Task (1 sentence), Action (most of your time, and say 'I', not 'we'), Result (with a number if you can). Aim for about 2 minutes.",
Concept:"Start with a one-sentence definition, then explain how it works, give an example, and finish with a trade-off or when you'd use it.",
Design:"Clarify the requirements and scale, sketch the main components, walk through the data flow, then discuss trade-offs: cost, latency, quality and failure modes."
};
