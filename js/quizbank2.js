// Even more quiz questions: a third set of 5 per week, plus questions generated from the coding plan
// (which pattern a problem practises, and which approach solves it). Format as in learn.js.
(function(){
const MORE=[
[ // 1 LLM APIs & prompting
["What's the context window?",["The browser tab","The most tokens a model can take in and produce in one request","The system prompt","The API rate limit"],1,"Prompt plus response must fit in the context window, so long chats and documents need trimming or summarising."],
["Which role holds the model's earlier replies in a chat API?",["system","user","assistant","tool"],2,"You send the conversation history back each time, with the model's past turns marked as assistant."],
["What's prompt chaining?",["Repeating one prompt","Splitting a task into steps where each prompt uses the last one's output","Using several API keys","Joining prompts with commas"],1,"Chaining breaks big tasks into reliable smaller steps, such as extract, then summarise, then format."],
["Why give the model an output example?",["To make it slower","It shows the exact format you want","It's required","To raise the temperature"],1,"A concrete example is one of the strongest ways to get a consistent format."],
["A request fails with HTTP 429. What happened?",["Bad API key","You hit a rate limit","The model is down for good","The prompt was empty"],1,"429 means too many requests. Back off and retry later."]],
[ // 2 Embeddings & RAG
["What does 'dimension' mean for an embedding?",["How many numbers are in the vector","The file size","The number of documents","The token count of the text"],0,"An embedding of dimension 384 is a list of 384 numbers."],
["Why use the same embedding model for documents and queries?",["It's cheaper","Vectors from different models aren't comparable","It's faster to type","Databases require it"],1,"Each model has its own vector space, so mixing models makes similarity scores meaningless."],
["What's approximate nearest neighbour (ANN) search?",["Guessing answers","Fast search that trades a little accuracy for speed","Searching by keyword","Sorting by date"],1,"Indexes like HNSW find very close matches quickly, without comparing against every vector."],
["Your RAG app answers from out-of-date documents. What helps most?",["A bigger model","Re-indexing when documents change, and storing dates as metadata","A higher temperature","Shorter prompts"],1,"Keeping the index in sync with the source is a key part of a real RAG system."],
["Too many retrieved chunks in the prompt can…",["Always improve answers","Distract the model and raise cost","Make it faster","Reduce tokens"],1,"More isn't always better. Irrelevant context can dilute the answer and costs tokens."]],
[ // 3 Evals & reliability
["What's an A/B comparison eval?",["Testing one output","Showing two outputs side by side and picking the better one","Checking spelling","Measuring speed"],1,"Pairwise comparison is often easier and more consistent than absolute scores."],
["Why run each eval case more than once?",["LLM outputs vary between runs","To save money","APIs require it","To make it slower"],0,"Because of sampling, one run can be lucky or unlucky. Repeats give a fairer picture."],
["What's a good first eval for a classifier-style LLM task?",["Accuracy against labelled examples","Vibes","Token count","Latency only"],0,"If there's a right answer, measure how often the model gets it."],
["Which metric suits 'did we retrieve the right document at all?'",["Recall@k","BLEU","Perplexity","Latency"],0,"Recall@k checks whether the right document is anywhere in the top k results."],
["What's a guardrail?",["A UI element","A check that blocks or fixes unsafe or invalid inputs and outputs","A type of model","A logging library"],1,"Guardrails validate what goes in and out, for example blocking personal data or invalid JSON."]],
[ // 4 Agents & tool use
["What's the ReAct pattern?",["A JavaScript library","Alternating reasoning and actions (tool calls) in a loop","A fine-tuning method","A database"],1,"ReAct interleaves thinking about the next step with taking actions and reading the results."],
["An agent's tool returns an error. What should the agent get back?",["Nothing","A clear error message it can reason about","A crash","An empty string"],1,"Readable errors let the model retry differently or explain the problem."],
["Why keep an agent's tool list short?",["Fewer tools means clearer choices and fewer mistakes","Tools are expensive to define","APIs allow only 3","It makes answers longer"],0,"Overlapping or numerous tools confuse tool selection."],
["What's the 'principle of least privilege' for agents?",["Give the agent only the permissions it needs","Use the smallest model","Write short prompts","Run it at night"],0,"Narrow permissions limit the damage from mistakes or prompt injection."],
["How do you test an agent reliably?",["Run it once","Use scenario tests with expected outcomes and check the steps it took","Ask it if it worked","Only check speed"],1,"Agents need scenario-based evals that check the final result and the path taken."]],
[ // 5 Transformers & ML fundamentals
["What does an LLM actually predict?",["The whole answer at once","The next token, one at a time","The user's intent","Grammar rules"],1,"Generation is repeated next-token prediction, each new token added to the input."],
["What is multi-head attention?",["Several attention operations in parallel, each learning different relationships","Several models voting","Attention over several documents","A GPU feature"],0,"Each head can focus on different patterns, such as syntax or long-range links."],
["What's gradient descent?",["A way to shrink a model","Adjusting weights step by step to reduce the loss","A type of tokenizer","A data cleaning method"],1,"Training follows the slope of the loss downhill to find better weights."],
["What's a validation set for?",["Training the model","Tuning choices and spotting overfitting on unseen data","Storing logs","Speeding up inference"],1,"You check progress on data the model doesn't train on."],
["What does 'pre-training' mean for LLMs?",["Writing prompts","Training on huge text corpora to predict the next token","Fine-tuning on chats","Testing the model"],1,"Pre-training builds general language ability before any fine-tuning."]],
[ // 6 Fine-tuning & serving
["What's an epoch in training?",["One pass over the whole training set","One prediction","One GPU","One minute"],0,"Several epochs means the model sees each example several times."],
["Your fine-tuned model is great on training examples but weak on new ones. What's happening?",["Underfitting","Overfitting","Quantization","Low temperature"],1,"It memorised the training set. Use more varied data, fewer epochs or regularisation."],
["What's a LoRA adapter file?",["A full copy of the model","Small trained weights you load on top of the base model","A tokenizer","A dataset"],1,"Adapters are tiny compared with the base model, so they're easy to share and swap."],
["What does tokens per second measure when serving?",["Cost","Generation speed","Accuracy","Context size"],1,"Higher tokens per second means faster streaming output."],
["Why use a small local model sometimes?",["Always better quality","Privacy, cost and offline use","It never makes mistakes","It has more knowledge"],1,"Local models keep data on your machine and cost nothing per call."]],
[ // 7 LLMOps & AI system design
["What should you alert on for an LLM feature?",["Every request","Error rate, latency, cost spikes and quality drops","Only CPU usage","Nothing"],1,"These signals catch outages, slowdowns, runaway bills and silent quality regressions."],
["What's a timeout for?",["Making answers longer","Stopping a slow call so the app can fail fast or fall back","Saving logs","Caching"],1,"Without timeouts, one slow model call can hang a whole request."],
["What's a queue useful for in AI systems?",["Handling slow or bursty work in the background","Storing prompts","Training models","Rendering UI"],0,"Queues smooth out spikes and let long jobs run without blocking users."],
["How do you estimate monthly LLM cost?",["Guess","Requests × average tokens per request × price per token","Count users only","Check CPU"],1,"Token volume times price gives a solid first estimate."],
["What's a feature flag for?",["Turning features on or off without redeploying","Styling buttons","Storing secrets","Tokenizing"],0,"Flags let you roll out a new prompt or model gradually and switch it off fast."]],
[ // 8 Multimodal & voice
["What's a vision language model (VLM)?",["A model that takes images and text and answers in text","A camera app","A video editor","An image compressor"],0,"VLMs combine an image encoder with a language model."],
["What does diarization do in speech processing?",["Translates speech","Works out who spoke when","Removes noise","Speeds up audio"],1,"Diarization splits a recording by speaker."],
["Why stream TTS audio?",["To save storage","So playback starts before the whole answer is synthesised","For better accuracy","It's required"],1,"Streaming audio cuts the delay before the user hears a reply."],
["What's a good test for document extraction?",["One perfect PDF","A mix of clean, scanned, rotated and table-heavy documents","Only images","Only text files"],1,"Real documents are messy. Test the hard cases."],
["Which file is easiest for an LLM to read as text?",["A scanned photo","A clean digital PDF with real text","A handwritten note","A chart image"],1,"Digital PDFs have extractable text. Scans need OCR or vision."]],
[ // 9 Shipping AI to production
["What does uvicorn do for a FastAPI app?",["Writes tests","Runs it as a web server","Builds Docker images","Stores data"],1,"Uvicorn is the ASGI server that serves FastAPI apps."],
["What's an environment variable?",["A Python type","A setting passed to a program by its environment, such as API keys","A Docker image","A test"],1,"Config and secrets go in environment variables so the same code runs anywhere."],
["Why pin dependency versions?",["Smaller files","So builds are reproducible and don't break unexpectedly","It's faster","Docker requires it"],1,"Unpinned packages can update and break your app overnight."],
["What's a smoke test after deploying?",["A load test","A quick check that the main path works","A security audit","A UI review"],1,"Hit the health endpoint and one real request to confirm the deploy is alive."],
["What's the benefit of structured (JSON) logs?",["They look nicer","They're easy to search and filter by fields","They're smaller","They're required"],1,"Fields like request_id, latency and model make debugging much faster."]],
[ // 10 Advanced RAG & multi-agent
["What's contextual retrieval?",["Adding a short summary of the document to each chunk before embedding","Retrieving by date","Using a bigger context window","Caching answers"],0,"Chunks often lose context on their own. Prepending context improves retrieval."],
["What's query decomposition?",["Deleting queries","Splitting a complex question into simpler sub-questions","Shortening prompts","Translating queries"],1,"Each sub-question is retrieved separately, then the answers are combined."],
["What's a good reason to use multiple agents?",["It's trendy","Separate roles with different tools or context that one agent would overload","It's always cheaper","It needs fewer tokens"],1,"Use multi-agent only when roles or context genuinely need separating."],
["What's self-reflection in agents?",["Agents checking and critiquing their own output before finishing","Logging","Restarting","Fine-tuning"],0,"A review step can catch mistakes, at the cost of extra calls."],
["What helps most when debugging a multi-agent system?",["Fewer logs","Tracing every message and handoff between agents","A faster GPU","A bigger model"],1,"You need to see who said what and when to find where things went wrong."]],
[ // 11 Capstone & mock interviews
["What's a good capstone scope?",["Everything at once","One clear user problem you can finish and measure in a week","A new foundation model","A social network"],1,"Small and finished beats big and half-built."],
["How should you talk about team projects?",["Say 'we' throughout","Be clear about your own part and decisions","Avoid details","Only describe the team"],1,"Interviewers need to know what you did."],
["What makes a demo video strong?",["Long intros","The problem, a live run and results, in 2 to 3 minutes","Background music","Showing the code line by line"],1,"Get to the working product fast."],
["How should you handle a question you can't answer?",["Make something up","Say what you know, reason out loud and say how you'd find out","Stay silent","Change topic"],1,"Honest reasoning beats bluffing."],
["Why tailor your CV for each role?",["It's required","To highlight the skills that role asks for","To make it longer","To avoid keywords"],1,"Matching the job description helps you pass screens and shows fit."]],
[ // Final review
["Which week covered BM25 and hybrid search?",["Evals and reliability","Fine-tuning","Multimodal","Production"],0,"Keyword search came up with retrieval evaluation, and again in advanced RAG."],
["Which is a serving tool, not a training method?",["vLLM","LoRA","QLoRA","Instruction tuning"],0,"vLLM serves models efficiently. The others change model weights."],
["Which helps both cost and speed?",["Routing easy questions to smaller models","Longer prompts","More retries","Higher temperature"],0,"Smaller models are cheaper and faster where they're good enough."],
["What should every AI project README show?",["A demo, how to run it and measured results","Only the licence","Your CV","Every file"],0,"Show value, reproducibility and evidence."],
["The best study habit for the long run is…",["Cramming once a month","Short, steady practice you can keep up","Never reviewing","Only reading"],1,"Consistency and sustainability beat intensity."]]
];
const L=window.LEARN||[];
MORE.forEach((qs,i)=>{if(L[i])L[i].quiz=L[i].quiz.concat(qs)});

// Generated from the coding plan: two questions per LeetCode problem.
const W=window.W||[],H=window.CODE_HINTS||{};
const patterns=[...new Set(W.map(w=>w.code))];
const others=(list,not,n)=>list.filter(x=>x!==not).sort(()=>Math.random()-.5).slice(0,n);
W.forEach((w,wi)=>{
  if(!L[wi])return;
  const gen=[];
  w.lc.forEach(name=>{
    gen.push([`Which coding pattern does "${name}" practise?`,[w.code,...others(patterns,w.code,3)],0,`"${name}" is in week ${wi+1}: ${w.code}.${H[name]?" "+H[name]:""}`,"pat:"+name]);
    if(H[name]){
      const wrong=others(Object.keys(H),name,3).map(k=>H[k]);
      gen.push([`Which approach solves "${name}"?`,[H[name],...wrong],0,H[name],"how:"+name]);
    }
  });
  L[wi].gen=gen;
});
})();
