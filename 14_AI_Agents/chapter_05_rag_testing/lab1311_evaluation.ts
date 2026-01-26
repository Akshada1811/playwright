/**
 * Lab 1311: RAG Evaluation for Test Automation
 *
 * CONCEPT:
 * RAG evaluation measures how well the system retrieves relevant
 * documents and generates accurate answers. For test automation,
 * we evaluate retrieval quality and answer correctness.
 *
 * BULLET POINTS:
 * - Retrieval metrics: Precision, recall, MRR
 * - Generation metrics: Faithfulness, relevance
 * - End-to-end: Answer correctness
 * - Human evaluation: Expert review
 * - Automated evaluation: LLM-as-judge
 *
 * EXAMPLES:
 * - Evaluate test search quality
 * - Measure answer accuracy
 * - Compare RAG configurations
 */

// ============================================
// 1. Evaluation Types
// ============================================

interface EvaluationResult {
  metric: string;
  score: number;
  details: Record<string, any>;
}

interface RetrievalEvaluation {
  precision: number;
  recall: number;
  mrr: number; // Mean Reciprocal Rank
  ndcg: number; // Normalized Discounted Cumulative Gain
}

interface GenerationEvaluation {
  faithfulness: number;
  relevance: number;
  coherence: number;
  completeness: number;
}

interface EvaluationDataset {
  questions: EvaluationQuestion[];
}

interface EvaluationQuestion {
  id: string;
  question: string;
  groundTruth: string;
  relevantDocIds: string[];
}

// ============================================
// 2. Retrieval Evaluator
// ============================================

class RetrievalEvaluator {
  // Evaluate retrieval quality
  evaluate(
    retrievedIds: string[],
    relevantIds: string[],
    k: number = 5
  ): RetrievalEvaluation {
    const retrievedSet = new Set(retrievedIds.slice(0, k));
    const relevantSet = new Set(relevantIds);

    // Precision@K
    const truePositives = [...retrievedSet].filter(id => relevantSet.has(id)).length;
    const precision = retrievedSet.size > 0 ? truePositives / retrievedSet.size : 0;

    // Recall@K
    const recall = relevantSet.size > 0 ? truePositives / relevantSet.size : 0;

    // MRR (Mean Reciprocal Rank)
    const mrr = this.calculateMRR(retrievedIds, relevantIds);

    // NDCG
    const ndcg = this.calculateNDCG(retrievedIds, relevantIds, k);

    return { precision, recall, mrr, ndcg };
  }

  private calculateMRR(retrieved: string[], relevant: string[]): number {
    const relevantSet = new Set(relevant);

    for (let i = 0; i < retrieved.length; i++) {
      if (relevantSet.has(retrieved[i])) {
        return 1 / (i + 1);
      }
    }

    return 0;
  }

  private calculateNDCG(retrieved: string[], relevant: string[], k: number): number {
    const relevantSet = new Set(relevant);

    // DCG
    let dcg = 0;
    for (let i = 0; i < Math.min(k, retrieved.length); i++) {
      const rel = relevantSet.has(retrieved[i]) ? 1 : 0;
      dcg += rel / Math.log2(i + 2);
    }

    // Ideal DCG
    let idcg = 0;
    for (let i = 0; i < Math.min(k, relevant.length); i++) {
      idcg += 1 / Math.log2(i + 2);
    }

    return idcg > 0 ? dcg / idcg : 0;
  }

  // Evaluate over dataset
  evaluateDataset(
    results: { questionId: string; retrievedIds: string[] }[],
    dataset: EvaluationDataset
  ): { average: RetrievalEvaluation; perQuestion: Map<string, RetrievalEvaluation> } {
    const perQuestion = new Map<string, RetrievalEvaluation>();
    let totalPrecision = 0, totalRecall = 0, totalMRR = 0, totalNDCG = 0;

    for (const result of results) {
      const question = dataset.questions.find(q => q.id === result.questionId);
      if (!question) continue;

      const evaluation = this.evaluate(result.retrievedIds, question.relevantDocIds);
      perQuestion.set(result.questionId, evaluation);

      totalPrecision += evaluation.precision;
      totalRecall += evaluation.recall;
      totalMRR += evaluation.mrr;
      totalNDCG += evaluation.ndcg;
    }

    const n = results.length;
    return {
      average: {
        precision: totalPrecision / n,
        recall: totalRecall / n,
        mrr: totalMRR / n,
        ndcg: totalNDCG / n,
      },
      perQuestion,
    };
  }
}

// ============================================
// 3. Generation Evaluator
// ============================================

class GenerationEvaluator {
  private llm: MockLLM;

  constructor(llm: MockLLM) {
    this.llm = llm;
  }

  // Evaluate generation quality
  async evaluate(
    question: string,
    answer: string,
    context: string[],
    groundTruth?: string
  ): Promise<GenerationEvaluation> {
    const [faithfulness, relevance, coherence, completeness] = await Promise.all([
      this.evaluateFaithfulness(answer, context),
      this.evaluateRelevance(question, answer),
      this.evaluateCoherence(answer),
      groundTruth ? this.evaluateCompleteness(answer, groundTruth) : Promise.resolve(0.5),
    ]);

    return { faithfulness, relevance, coherence, completeness };
  }

  // Check if answer is grounded in context
  private async evaluateFaithfulness(answer: string, context: string[]): Promise<number> {
    const prompt = `
Rate how well the answer is supported by the context (0-1).
Only consider if claims in the answer can be verified from the context.

Context:
${context.join('\n\n')}

Answer: ${answer}

Score (0-1):`;

    const response = await this.llm.generate(prompt);
    return this.parseScore(response);
  }

  // Check if answer addresses the question
  private async evaluateRelevance(question: string, answer: string): Promise<number> {
    const prompt = `
Rate how relevant the answer is to the question (0-1).
Consider if the answer directly addresses what was asked.

Question: ${question}

Answer: ${answer}

Score (0-1):`;

    const response = await this.llm.generate(prompt);
    return this.parseScore(response);
  }

  // Check answer coherence
  private async evaluateCoherence(answer: string): Promise<number> {
    const prompt = `
Rate the coherence of this answer (0-1).
Consider clarity, logical flow, and readability.

Answer: ${answer}

Score (0-1):`;

    const response = await this.llm.generate(prompt);
    return this.parseScore(response);
  }

  // Check completeness against ground truth
  private async evaluateCompleteness(answer: string, groundTruth: string): Promise<number> {
    const prompt = `
Rate how complete the answer is compared to the expected answer (0-1).
Consider if all key points are covered.

Expected: ${groundTruth}

Actual: ${answer}

Score (0-1):`;

    const response = await this.llm.generate(prompt);
    return this.parseScore(response);
  }

  private parseScore(response: string): number {
    const match = response.match(/([0-9.]+)/);
    if (match) {
      const score = parseFloat(match[1]);
      return Math.min(1, Math.max(0, score));
    }
    return 0.5; // Default
  }
}

// ============================================
// 4. End-to-End Evaluator
// ============================================

class EndToEndEvaluator {
  private retrievalEvaluator: RetrievalEvaluator;
  private generationEvaluator: GenerationEvaluator;

  constructor(llm: MockLLM) {
    this.retrievalEvaluator = new RetrievalEvaluator();
    this.generationEvaluator = new GenerationEvaluator(llm);
  }

  async evaluate(
    question: string,
    retrievedIds: string[],
    retrievedContent: string[],
    answer: string,
    relevantIds: string[],
    groundTruth?: string
  ): Promise<{
    retrieval: RetrievalEvaluation;
    generation: GenerationEvaluation;
    overall: number;
  }> {
    const retrieval = this.retrievalEvaluator.evaluate(retrievedIds, relevantIds);
    const generation = await this.generationEvaluator.evaluate(
      question,
      answer,
      retrievedContent,
      groundTruth
    );

    // Calculate overall score
    const overall = (
      retrieval.precision * 0.2 +
      retrieval.recall * 0.1 +
      generation.faithfulness * 0.3 +
      generation.relevance * 0.25 +
      generation.completeness * 0.15
    );

    return { retrieval, generation, overall };
  }
}

// ============================================
// 5. Evaluation Runner
// ============================================

class EvaluationRunner {
  private evaluator: EndToEndEvaluator;

  constructor(llm: MockLLM) {
    this.evaluator = new EndToEndEvaluator(llm);
  }

  async runEvaluation(
    ragSystem: MockRAGSystem,
    dataset: EvaluationDataset
  ): Promise<EvaluationReport> {
    console.log(`   Running evaluation on ${dataset.questions.length} questions`);

    const results: QuestionResult[] = [];

    for (const question of dataset.questions) {
      console.log(`   Evaluating: "${question.question.substring(0, 30)}..."`);

      // Run RAG system
      const ragResult = await ragSystem.query(question.question);

      // Evaluate
      const evaluation = await this.evaluator.evaluate(
        question.question,
        ragResult.retrievedIds,
        ragResult.retrievedContent,
        ragResult.answer,
        question.relevantDocIds,
        question.groundTruth
      );

      results.push({
        questionId: question.id,
        question: question.question,
        answer: ragResult.answer,
        evaluation,
      });
    }

    return this.generateReport(results);
  }

  private generateReport(results: QuestionResult[]): EvaluationReport {
    const avgRetrieval = {
      precision: this.average(results.map(r => r.evaluation.retrieval.precision)),
      recall: this.average(results.map(r => r.evaluation.retrieval.recall)),
      mrr: this.average(results.map(r => r.evaluation.retrieval.mrr)),
      ndcg: this.average(results.map(r => r.evaluation.retrieval.ndcg)),
    };

    const avgGeneration = {
      faithfulness: this.average(results.map(r => r.evaluation.generation.faithfulness)),
      relevance: this.average(results.map(r => r.evaluation.generation.relevance)),
      coherence: this.average(results.map(r => r.evaluation.generation.coherence)),
      completeness: this.average(results.map(r => r.evaluation.generation.completeness)),
    };

    const overallScore = this.average(results.map(r => r.evaluation.overall));

    return {
      totalQuestions: results.length,
      averageRetrieval: avgRetrieval,
      averageGeneration: avgGeneration,
      overallScore,
      results,
    };
  }

  private average(values: number[]): number {
    return values.reduce((a, b) => a + b, 0) / values.length;
  }
}

interface QuestionResult {
  questionId: string;
  question: string;
  answer: string;
  evaluation: {
    retrieval: RetrievalEvaluation;
    generation: GenerationEvaluation;
    overall: number;
  };
}

interface EvaluationReport {
  totalQuestions: number;
  averageRetrieval: RetrievalEvaluation;
  averageGeneration: GenerationEvaluation;
  overallScore: number;
  results: QuestionResult[];
}

// ============================================
// 6. Mock Implementations
// ============================================

class MockLLM {
  async generate(prompt: string): Promise<string> {
    // Return mock scores
    if (prompt.includes('Score')) {
      return '0.85';
    }
    return 'Mock response';
  }
}

class MockRAGSystem {
  async query(question: string): Promise<{
    answer: string;
    retrievedIds: string[];
    retrievedContent: string[];
  }> {
    return {
      answer: `Based on the test documentation, ${question.toLowerCase()} involves checking authentication flows and error handling.`,
      retrievedIds: ['doc-1', 'doc-2', 'doc-3'],
      retrievedContent: [
        'Test login with valid credentials',
        'Test error handling for invalid password',
        'Verify dashboard after authentication',
      ],
    };
  }
}

// ============================================
// 7. Example Usage
// ============================================

async function exampleRAGEvaluation() {
  console.log('='.repeat(50));
  console.log('📊 RAG EVALUATION');
  console.log('='.repeat(50));

  const llm = new MockLLM();

  // 1. Retrieval Evaluation
  console.log('\n1️⃣ Retrieval Evaluation:');
  const retrievalEval = new RetrievalEvaluator();

  const retrieved = ['doc-1', 'doc-3', 'doc-5', 'doc-2', 'doc-7'];
  const relevant = ['doc-1', 'doc-2', 'doc-4'];

  const retrievalResult = retrievalEval.evaluate(retrieved, relevant, 5);
  console.log(`   Precision@5: ${(retrievalResult.precision * 100).toFixed(1)}%`);
  console.log(`   Recall@5: ${(retrievalResult.recall * 100).toFixed(1)}%`);
  console.log(`   MRR: ${retrievalResult.mrr.toFixed(3)}`);
  console.log(`   NDCG@5: ${retrievalResult.ndcg.toFixed(3)}`);

  // 2. Generation Evaluation
  console.log('\n2️⃣ Generation Evaluation:');
  const genEval = new GenerationEvaluator(llm);

  const genResult = await genEval.evaluate(
    'What login tests do we have?',
    'We have tests for valid login, invalid password, and session management.',
    ['Test valid login flow', 'Test invalid password error', 'Test session timeout'],
    'Tests cover valid login, invalid credentials, and session handling.'
  );

  console.log(`   Faithfulness: ${(genResult.faithfulness * 100).toFixed(1)}%`);
  console.log(`   Relevance: ${(genResult.relevance * 100).toFixed(1)}%`);
  console.log(`   Coherence: ${(genResult.coherence * 100).toFixed(1)}%`);
  console.log(`   Completeness: ${(genResult.completeness * 100).toFixed(1)}%`);

  // 3. End-to-End Evaluation
  console.log('\n3️⃣ End-to-End Evaluation:');
  const runner = new EvaluationRunner(llm);
  const ragSystem = new MockRAGSystem();

  const dataset: EvaluationDataset = {
    questions: [
      {
        id: 'q1',
        question: 'What authentication tests exist?',
        groundTruth: 'Tests for login, logout, and session management.',
        relevantDocIds: ['doc-1', 'doc-2'],
      },
      {
        id: 'q2',
        question: 'How do we test error handling?',
        groundTruth: 'Error tests check invalid inputs and API failures.',
        relevantDocIds: ['doc-2', 'doc-3'],
      },
    ],
  };

  const report = await runner.runEvaluation(ragSystem, dataset);

  console.log('\n📈 Evaluation Report:');
  console.log(`   Questions evaluated: ${report.totalQuestions}`);
  console.log(`   Overall score: ${(report.overallScore * 100).toFixed(1)}%`);
  console.log(`   Avg Precision: ${(report.averageRetrieval.precision * 100).toFixed(1)}%`);
  console.log(`   Avg Faithfulness: ${(report.averageGeneration.faithfulness * 100).toFixed(1)}%`);
}

/**
 * EXERCISE:
 * 1. Implement human evaluation interface
 * 2. Add A/B testing for RAG configs
 * 3. Create evaluation dashboard
 * 4. Implement continuous evaluation
 * 5. Add statistical significance tests
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you create evaluation datasets?
 * A1: Collect real user questions, have experts
 *     annotate relevant docs and expected answers,
 *     and include edge cases.
 *
 * Q2: How reliable is LLM-as-judge?
 * A2: Generally correlates with human judgment but
 *     can have biases. Use multiple judges and
 *     validate with human evaluation.
 */

/**
 * LEARNING:
 * - Retrieval and generation need separate metrics
 * - Ground truth enables objective evaluation
 * - LLM-as-judge scales evaluation
 * - Continuous evaluation tracks quality
 *
 * ONE LINER:
 * "RAG evaluation: Measuring the quality of knowledge retrieval."
 */

export { RetrievalEvaluator, GenerationEvaluator, EndToEndEvaluator, EvaluationRunner };
