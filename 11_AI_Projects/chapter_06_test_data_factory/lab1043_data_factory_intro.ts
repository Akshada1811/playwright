/**
 * Lab 1043: AI-Powered Test Data Factory
 *
 * CONCEPT:
 * A test data factory generates realistic, context-aware test data on demand.
 * AI-powered factories use LLMs to create data that matches real-world patterns,
 * edge cases, and domain-specific requirements.
 *
 * BULLET POINTS:
 * - Factory pattern: Create objects with sensible defaults
 * - Builder pattern: Chain methods for customization
 * - Faker libraries: Generate realistic random data
 * - AI generation: Context-aware, domain-specific data
 * - Relationships: Handle related data (user -> orders)
 *
 * EXAMPLES:
 * - Generate 100 realistic user profiles
 * - Create edge case data for validation testing
 * - Build complex object graphs with relationships
 */

// ============================================
// 1. Basic Data Factory Pattern
// ============================================

interface User {
  id: string;
  email: string;
  name: string;
  age: number;
  role: 'admin' | 'user' | 'guest';
  createdAt: Date;
}

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  inStock: boolean;
}

interface Order {
  id: string;
  userId: string;
  products: { productId: string; quantity: number }[];
  total: number;
  status: 'pending' | 'shipped' | 'delivered';
}

// ============================================
// 2. Factory with Builder Pattern
// ============================================

class UserFactory {
  private defaults: Partial<User> = {
    role: 'user',
    createdAt: new Date(),
  };
  private overrides: Partial<User> = {};

  withEmail(email: string): this {
    this.overrides.email = email;
    return this;
  }

  withName(name: string): this {
    this.overrides.name = name;
    return this;
  }

  withRole(role: User['role']): this {
    this.overrides.role = role;
    return this;
  }

  withAge(age: number): this {
    this.overrides.age = age;
    return this;
  }

  build(): User {
    const id = this.generateId();
    return {
      id,
      email: this.overrides.email || `user_${id}@test.com`,
      name: this.overrides.name || `Test User ${id}`,
      age: this.overrides.age || this.randomInt(18, 80),
      role: this.overrides.role || this.defaults.role || 'user',
      createdAt: this.defaults.createdAt || new Date(),
    };
  }

  buildMany(count: number): User[] {
    return Array.from({ length: count }, () => {
      const user = this.build();
      this.overrides = {}; // Reset for next build
      return user;
    });
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 10);
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}

// ============================================
// 3. AI-Powered Data Generator
// ============================================

class AIDataFactory {
  private apiKey: string;

  constructor(apiKey: string = process.env.OPENAI_API_KEY || '') {
    this.apiKey = apiKey;
  }

  async generateRealisticData<T>(
    schema: string,
    context: string,
    count: number = 1
  ): Promise<T[]> {
    const prompt = `Generate ${count} realistic test data objects.

Schema: ${schema}

Context: ${context}

Requirements:
- Data should be realistic and varied
- Include edge cases where appropriate
- Names and emails should look real
- Numbers should be within reasonable ranges

Respond with a JSON array of objects matching the schema.`;

    // In production, call OpenAI API
    // Mock response for demonstration
    return this.mockGenerate(schema, count);
  }

  private mockGenerate<T>(schema: string, count: number): T[] {
    // Generate mock data based on schema
    const results: any[] = [];

    for (let i = 0; i < count; i++) {
      if (schema.includes('User')) {
        results.push({
          id: `user_${i + 1}`,
          email: `${['john', 'jane', 'bob', 'alice'][i % 4]}@example.com`,
          name: ['John Smith', 'Jane Doe', 'Bob Wilson', 'Alice Brown'][i % 4],
          age: 25 + (i * 5) % 40,
          role: ['user', 'admin', 'user', 'guest'][i % 4],
          createdAt: new Date(),
        });
      }
    }

    return results as T[];
  }

  async generateEdgeCases<T>(schema: string, field: string): Promise<T[]> {
    const prompt = `Generate edge case test data for the "${field}" field.

Schema: ${schema}

Include:
- Minimum valid value
- Maximum valid value
- Boundary values
- Empty/null cases
- Special characters
- Unicode characters
- Very long strings
- SQL injection attempts
- XSS payloads (for security testing)

Respond with a JSON array.`;

    // Mock edge case generation
    return [
      { [field]: '' },
      { [field]: null },
      { [field]: 'a'.repeat(1000) },
      { [field]: '<script>alert("xss")</script>' },
      { [field]: "'; DROP TABLE users; --" },
      { [field]: '🎉🎊🎈' },
    ] as T[];
  }
}

// ============================================
// 4. Related Data Factory
// ============================================

class TestDataFactory {
  private users: User[] = [];
  private products: Product[] = [];
  private orders: Order[] = [];

  async createUserWithOrders(orderCount: number = 2): Promise<{
    user: User;
    orders: Order[];
  }> {
    const user = new UserFactory().build();
    this.users.push(user);

    // Create products if needed
    if (this.products.length < 3) {
      this.products = this.createProducts(10);
    }

    // Create orders for user
    const orders: Order[] = [];
    for (let i = 0; i < orderCount; i++) {
      const orderProducts = this.randomProducts(1, 5);
      const order: Order = {
        id: `order_${Date.now()}_${i}`,
        userId: user.id,
        products: orderProducts,
        total: orderProducts.reduce((sum, p) => {
          const product = this.products.find(prod => prod.id === p.productId);
          return sum + (product?.price || 0) * p.quantity;
        }, 0),
        status: 'pending',
      };
      orders.push(order);
      this.orders.push(order);
    }

    return { user, orders };
  }

  private createProducts(count: number): Product[] {
    const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports'];
    return Array.from({ length: count }, (_, i) => ({
      id: `product_${i + 1}`,
      name: `Product ${i + 1}`,
      price: Math.round(Math.random() * 100) + 10,
      category: categories[i % categories.length],
      inStock: Math.random() > 0.2,
    }));
  }

  private randomProducts(min: number, max: number): { productId: string; quantity: number }[] {
    const count = Math.floor(Math.random() * (max - min + 1)) + min;
    return Array.from({ length: count }, () => ({
      productId: this.products[Math.floor(Math.random() * this.products.length)].id,
      quantity: Math.floor(Math.random() * 3) + 1,
    }));
  }

  // Cleanup method for tests
  getCreatedData(): { users: User[]; products: Product[]; orders: Order[] } {
    return {
      users: this.users,
      products: this.products,
      orders: this.orders,
    };
  }
}

// ============================================
// 5. Usage Examples
// ============================================

async function exampleUsage() {
  // Basic factory
  const user = new UserFactory()
    .withEmail('admin@test.com')
    .withRole('admin')
    .build();
  console.log('Created admin:', user);

  // Bulk generation
  const users = new UserFactory().buildMany(5);
  console.log(`Created ${users.length} users`);

  // AI-powered generation
  const aiFactory = new AIDataFactory();
  const realisticUsers = await aiFactory.generateRealisticData<User>(
    'User { id, email, name, age, role }',
    'E-commerce platform with diverse user base',
    10
  );
  console.log('AI-generated users:', realisticUsers);

  // Related data
  const dataFactory = new TestDataFactory();
  const { user: customer, orders } = await dataFactory.createUserWithOrders(3);
  console.log(`Customer ${customer.name} has ${orders.length} orders`);
}

/**
 * EXERCISE:
 * 1. Create factories for your application's data models
 * 2. Implement AI-powered edge case generation
 * 3. Build a factory for complex object relationships
 * 4. Add data cleanup/seeding for test isolation
 * 5. Integrate with your test framework (beforeEach/afterEach)
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: What's the difference between Factory and Builder patterns?
 * A1: Factory creates objects with defaults. Builder allows step-by-step
 *     customization with method chaining before creating the object.
 *
 * Q2: How does AI improve test data generation?
 * A2: AI generates realistic, context-aware data that matches domain
 *     patterns, identifies edge cases, and creates varied test scenarios.
 */

/**
 * LEARNING:
 * - Factories reduce test setup boilerplate
 * - Builder pattern enables flexible customization
 * - AI generates more realistic test data
 * - Related data factories handle complex relationships
 *
 * ONE LINER:
 * "Data factories: Generate once, test everywhere."
 */

export { UserFactory, AIDataFactory, TestDataFactory };
