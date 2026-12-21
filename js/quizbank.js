// Extra quiz questions, added to each week's quiz in learn.js (same order as the weeks, then final review).
// Format: [question, [4 options], index of correct option, explanation]
(function(){
const MORE=[
[ // 1 LLM APIs & prompting
["What is a system prompt for?",["Storing API keys","Setting the model's role, rules and context for the whole chat","Logging errors","Choosing the model size"],1,"The system prompt frames every turn, setting who the model is, what it should do and what it must avoid."],
["Roughly how many English words fit in 1,000 tokens?",["About 100","About 750","About 5,000","Exactly 1,000"],1,"A token is about 3/4 of a word in English, so 1,000 tokens is roughly 750 words."],
["Why ask the model to think step by step?",["It lowers cost","It often improves accuracy on reasoning tasks","It shortens answers","It disables safety"],1,"Writing out intermediate steps helps on maths, logic and multi-step problems."],
["What does max_tokens control?",["The size of the prompt","The longest response the model may generate","The context window","The number of requests per minute"],1,"It caps the output length. The response stops when it reaches the limit."],
["Where should an API key never go?",["An environment variable","A .env file listed in .gitignore","A public GitHub repo","A secrets manager"],2,"Keys pushed to public repos get found and abused within minutes. Rotate any key that leaks."]],
[ // 2 Embeddings & RAG
["Which store is designed for nearest-neighbour search over vectors?",["A vector database","A CSV file","A message queue","A CDN"],0,"Vector databases index embeddings so similar vectors can be found quickly."],
["What does top-k mean in retrieval?",["The k most similar chunks are returned","Only k documents are stored","k models vote","The prompt has k parts"],0,"You fetch the k best-matching chunks and put them in the prompt."],
["Retrieved chunks are relevant but the answer is still wrong. What's the likely cause?",["The embedding model","The generation step: prompt or model","The vector database","Disk speed"],1,"If retrieval worked, look at how the prompt uses the chunks and whether the model follows them."],
["What does a reranker do?",["Re-embeds the whole corpus","Re-scores the retrieved candidates with a more precise model","Sorts chunks alphabetically","Compresses the index"],1,"A cross-encoder reranker reads the query and each chunk together, which is slower but more accurate."],
["Why store metadata with each chunk?",["To make embeddings smaller","For citations and filtering, such as by source or date","It's required by every database","To speed up the LLM"],1,"Metadata lets you cite sources and filter results, for example only documents from 2025."]],
[ // 3 Evals & reliability
["What does MRR reward?",["Finding a correct result as high in the ranking as possible","Short answers","Low latency","Many results"],0,"Mean reciprocal rank averages 1/rank of the first correct result, so rank 1 scores 1 and rank 2 scores 0.5."],
["What does faithfulness measure in a RAG answer?",["Whether it's polite","Whether its claims are supported by the retrieved context","Its length","Its speed"],1,"A faithful answer only states what the sources support."],
["Why include questions your docs can't answer in an eval set?",["To make the test longer","To check the app says 'I don't know' instead of inventing an answer","To lower scores","To test speed"],1,"Unanswerable questions are how you measure hallucination."],
["What's a regression in LLM apps?",["A statistics model","Quality getting worse after a change","A slow response","A type of prompt"],1,"A new prompt or model can quietly break cases that used to work. Evals catch it."],
["When should you look at real outputs by hand?",["Never, metrics are enough","Regularly, especially when starting out","Only after launch","Only when users complain"],1,"Reading outputs shows you failure modes that metrics miss, and helps you design better metrics."]],
[ // 4 Agents & tool use
["Which is a workflow rather than an agent?",["A fixed chain: summarise, then translate, then email","A model that picks tools until the task is done","A model that writes and runs its own plan","A research bot that decides what to search"],0,"Workflows follow predefined steps. Agents decide their own steps at run time."],
["What makes a tool description good?",["Very short names only","Clear purpose, parameters and when to use it","Lots of emojis","Hidden instructions"],1,"The model chooses tools from their descriptions, so clarity directly improves tool choice."],
["An agent keeps calling the same tool with the same arguments. What's a good fix?",["Raise the temperature","Detect repeats, return clearer errors and cap the steps","Remove all tools","Use a longer prompt"],1,"Loops often come from unclear tool results. Better error messages and loop detection help."],
["Before an agent deletes files or sends emails, it should…",["Act quickly","Ask a human to confirm","Retry twice","Lower the temperature"],1,"Keep a human in the loop for irreversible or outward-facing actions."],
["What does an MCP server expose?",["Model weights","Tools, resources and prompts for AI apps","GPU drivers","A web UI"],1,"MCP servers offer tools to call, resources to read and reusable prompts to any MCP client."]],
[ // 5 Transformers & ML fundamentals
["In attention, what are Q, K and V?",["Quality, Key, Value","Query, Key, Value","Queue, Kernel, Vector","Quantile, Knot, Variance"],1,"Queries are matched against keys to weight the values."],
["What do residual connections help with?",["Tokenization","Training deep networks by letting gradients flow","Reducing vocabulary size","Data cleaning"],1,"Adding a layer's input to its output makes very deep stacks trainable."],
["Why does a transformer need positional information?",["Attention itself ignores word order","To save memory","To handle images","For faster training"],0,"Without positional encodings, attention would treat a sentence as a bag of words."],
["What is the softmax function used for?",["Turning scores into probabilities that sum to 1","Sorting tokens","Compressing weights","Splitting text"],0,"Softmax exponentiates and normalises scores, used for attention weights and next-token probabilities."],
["Recall answers which question?",["Of the items I flagged, how many were right?","Of all the right items, how many did I find?","How fast was it?","How confident was it?"],1,"Recall is coverage: the share of real positives you found."]],
[ // 6 Fine-tuning & serving
["What is instruction tuning?",["Teaching a model to follow instructions using instruction and response pairs","Writing better prompts","Compressing a model","Adding RAG"],0,"Base models predict text. Instruction tuning teaches them to respond helpfully to requests."],
["What does QLoRA add to LoRA?",["Training on a quantized base model to save more memory","Quantum computing","Bigger adapters","No base model"],0,"QLoRA fine-tunes LoRA adapters on a 4-bit quantized base model, so it fits on smaller GPUs."],
["Which number tells you how quickly a served model starts replying?",["Time to first token","Total tokens","Model size","Batch size"],0,"Time to first token is what users feel most in chat apps."],
["Why might a fine-tuned model get worse at general tasks?",["Catastrophic forgetting","Too much RAM","Wrong tokenizer","High temperature"],0,"Training hard on a narrow dataset can overwrite general abilities. LoRA and mixed data reduce it."],
["What does batching do when serving a model?",["Runs several requests together for higher throughput","Splits one request into many","Caches answers","Lowers quality"],0,"GPUs are efficient in parallel, so batching serves more users on the same hardware."]],
[ // 7 LLMOps & AI system design
["What's a trace in LLM observability?",["A record of every step and call in one request","A model checkpoint","A type of prompt","A GPU log"],0,"Traces show the full path of a request, such as retrieval, model calls and tools, with timing and cost."],
["What's a good way to test a new prompt in production safely?",["Ship it to everyone","A/B test it on a small share of traffic","Ask the model","Skip testing"],1,"Gradual rollouts and A/B tests limit the damage if the new version is worse."],
["Semantic caching matches requests by…",["Exact string","Similar meaning, using embeddings","User ID","Time of day"],1,"Questions phrased differently but meaning the same can reuse a cached answer."],
["Retrying with exponential backoff means…",["Waiting longer after each failed attempt","Retrying instantly forever","Lowering the temperature each time","Switching users"],0,"Growing waits (1s, 2s, 4s…) avoid hammering a struggling service."],
["Which cost lever usually saves the most?",["Using a smaller model where it's good enough","Shorter variable names","More logging","Bigger servers"],0,"Model choice dominates LLM cost. Route easy tasks to cheaper models."]],
[ // 8 Multimodal & voice
["What's speech-to-text also called?",["ASR (automatic speech recognition)","TTS","OCR","NER"],0,"ASR turns audio into text. TTS goes the other way."],
["Why are images costly in prompts?",["They're converted into many tokens","They need a GPU on your laptop","They're always rejected","They slow the internet"],0,"Images are encoded into tokens, often hundreds to over a thousand per image depending on size."],
["To cut image cost, a simple first step is…",["Resizing images to what the task needs","Sending them twice","Converting to BMP","Adding captions"],0,"Smaller images use fewer tokens, and many tasks don't need full resolution."],
["What does TTS stand for?",["Text-to-speech","Token transfer service","Training test split","Time to stream"],0,"TTS turns text into spoken audio."],
["Which task suits a vision model best?",["Reading a chart and summarising its trend","Sorting a database","Hashing passwords","Compiling code"],0,"Vision models understand visual layouts like charts, diagrams and screenshots."]],
[ // 9 Shipping AI to production
["What does FastAPI use to validate request bodies?",["Pydantic models","Regex only","XML schemas","Nothing"],0,"FastAPI reads type hints and Pydantic models to validate input and generate docs."],
["What's a Docker image compared with a container?",["The image is a template, a container is a running instance","They're the same","A container builds images","Images only run on Linux servers"],0,"You build an image once and run one or more containers from it."],
["Which item belongs in .gitignore?",["requirements.txt","README.md",".env","Dockerfile"],2,".env holds secrets and local settings, so it should never be committed."],
["What does CI stand for?",["Continuous integration","Code inspection","Container image","Cloud infrastructure"],0,"Continuous integration runs builds and tests automatically on every change."],
["Why make a service stateless?",["So you can run several copies and restart them safely","To save disk","For better prompts","It's required by Python"],0,"Stateless services keep data in a database or cache, so they scale and recover easily."]],
[ // 10 Advanced RAG & multi-agent
["What does hybrid search combine?",["Keyword search and vector search","Two LLMs","SQL and NoSQL","CPU and GPU"],0,"Keyword search catches exact terms like product codes. Vector search catches meaning."],
["What is GraphRAG built around?",["A knowledge graph of entities and relationships","Bar charts","GPU graphs","Call graphs"],0,"GraphRAG extracts entities and links them, which helps with questions spanning many documents."],
["What is an orchestrator in a multi-agent system?",["The agent that plans and assigns sub-tasks to others","A GPU scheduler","A logging tool","A database"],0,"The orchestrator breaks the task down, hands out the parts and combines the results."],
["Why summarise long agent conversations?",["To keep within the context window and cut cost","To make them sound nicer","Because models forget instantly","To hide errors"],0,"Summaries keep key facts while freeing up context space."],
["What does parent-document retrieval do?",["Searches small chunks but returns their larger surrounding section","Deletes duplicates","Retrieves only titles","Retrieves only the first page"],0,"Small chunks match precisely, while the larger parent section gives the model enough context."]],
[ // 11 Capstone & mock interviews
["What's the best length for 'Tell me about yourself'?",["About 60 to 90 seconds","10 minutes","One sentence","As long as needed"],0,"Short and focused: who you are, what you've built and why this role."],
["Asked about a weakness, you should…",["Say you have none","Name a real one and what you're doing about it","Name a strength in disguise","Change the subject"],1,"Honest self-awareness plus action is what interviewers look for."],
["What should a project README open with?",["The licence","What it does, a demo and how to run it","The full file tree","Your CV"],1,"Readers decide in seconds. Show the value and a demo first."],
["What should you do at the end of an interview?",["Ask thoughtful questions about the team and role","Ask about salary only","Say you have no questions","Leave quickly"],0,"Good questions show interest and help you judge the job too."],
["In system design, admitting a trade-off shows…",["Weakness","Engineering judgement","Lack of preparation","Nothing"],1,"Every design has trade-offs, and naming them is a sign of seniority."]],
[ // Final review
["Which pairing is correct?",["Recall@k: retrieval, LoRA: fine-tuning","Recall@k: fine-tuning, LoRA: retrieval","Both are prompting techniques","Both are serving tools"],0,"Recall@k measures retrieval. LoRA is a fine-tuning method."],
["What's the first thing to do when an LLM app's quality drops?",["Switch models immediately","Check traces and run the eval set to find what changed","Add more prompts","Restart servers"],1,"Measure before you change anything. Traces and evals show where it broke."],
["Which technique fights hallucinations most directly?",["Grounding answers in retrieved sources with citations","Raising the temperature","Longer outputs","Bigger batch sizes"],0,"Grounding plus citations, and allowing 'I don't know', reduces made-up answers."],
["Where do agents add the most value?",["Open-ended tasks where steps can't be fixed in advance","Simple fixed pipelines","Static web pages","Sorting lists"],0,"If you can write the steps down in advance, a workflow is simpler and cheaper."],
["What makes progress stick after this plan?",["Shipping and writing about real projects regularly","Only watching tutorials","Collecting certificates","Waiting for the perfect idea"],0,"Building, measuring and sharing compounds into a portfolio and real skill."]]
];
MORE.forEach((qs,i)=>{if(window.LEARN&&window.LEARN[i])window.LEARN[i].quiz=window.LEARN[i].quiz.concat(qs)});
})();
