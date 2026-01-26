/**
 * Lab 1327: AI-Powered Resource Allocation for Test Planning
 *
 * CONCEPT:
 * Resource allocation uses AI to optimally assign testers,
 * tools, and environments to testing tasks based on skills,
 * availability, and project priorities.
 *
 * BULLET POINTS:
 * - Skill-based assignment
 * - Workload balancing
 * - Environment scheduling
 * - Tool allocation
 * - Capacity planning
 *
 * EXAMPLES:
 * - Assign testers to test cases
 * - Schedule test environments
 * - Balance team workload
 */

// ============================================
// 1. Resource Types
// ============================================

interface TeamMember {
  id: string;
  name: string;
  role: 'lead' | 'senior' | 'mid' | 'junior';
  skills: Skill[];
  availability: Availability;
  currentWorkload: number; // hours
  maxCapacity: number; // hours per week
}

interface Skill {
  name: string;
  level: 'expert' | 'proficient' | 'familiar' | 'learning';
  yearsExperience: number;
}

interface Availability {
  hoursPerWeek: number;
  unavailableDates: DateRange[];
  preferredTasks: string[];
}

interface DateRange {
  start: Date;
  end: Date;
}

interface TestEnvironment {
  id: string;
  name: string;
  type: 'development' | 'staging' | 'production-like' | 'performance';
  capacity: number; // concurrent tests
  availability: EnvironmentAvailability;
  cost: number; // per hour
}

interface EnvironmentAvailability {
  schedule: WeeklySchedule;
  maintenanceWindows: DateRange[];
  currentUsage: number;
}

interface WeeklySchedule {
  monday: TimeSlot[];
  tuesday: TimeSlot[];
  wednesday: TimeSlot[];
  thursday: TimeSlot[];
  friday: TimeSlot[];
  saturday: TimeSlot[];
  sunday: TimeSlot[];
}

interface TimeSlot {
  start: string; // HH:MM
  end: string;
}

interface TestTask {
  id: string;
  name: string;
  type: 'manual' | 'automated' | 'exploratory' | 'performance';
  requiredSkills: string[];
  estimatedHours: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  deadline?: Date;
  environmentNeeds: string[];
}

interface ResourceAllocation {
  id: string;
  projectName: string;
  createdAt: Date;
  assignments: TaskAssignment[];
  environmentSchedule: EnvironmentBooking[];
  workloadSummary: WorkloadSummary;
  conflicts: AllocationConflict[];
  recommendations: AllocationRecommendation[];
}

interface TaskAssignment {
  taskId: string;
  taskName: string;
  assigneeId: string;
  assigneeName: string;
  startDate: Date;
  endDate: Date;
  allocatedHours: number;
  skillMatch: number; // 0-100
}

interface EnvironmentBooking {
  environmentId: string;
  environmentName: string;
  taskId: string;
  startTime: Date;
  endTime: Date;
  estimatedCost: number;
}

interface WorkloadSummary {
  byMember: MemberWorkload[];
  totalHours: number;
  averageUtilization: number;
  overallocated: string[];
  underutilized: string[];
}

interface MemberWorkload {
  memberId: string;
  memberName: string;
  allocatedHours: number;
  capacity: number;
  utilization: number;
  tasks: string[];
}

interface AllocationConflict {
  type: 'overallocation' | 'skill_mismatch' | 'schedule_conflict' | 'environment_unavailable';
  description: string;
  affectedResources: string[];
  severity: 'high' | 'medium' | 'low';
  suggestion: string;
}

interface AllocationRecommendation {
  priority: number;
  recommendation: string;
  impact: string;
  effort: 'low' | 'medium' | 'high';
}

// ============================================
// 2. Skill Matcher
// ============================================

class SkillMatcher {
  private levelScores: Record<string, number> = {
    expert: 100,
    proficient: 75,
    familiar: 50,
    learning: 25,
  };

  calculateMatch(member: TeamMember, requiredSkills: string[]): number {
    if (requiredSkills.length === 0) return 100;

    let totalScore = 0;
    let matchedSkills = 0;

    for (const required of requiredSkills) {
      const skill = member.skills.find(s =>
        s.name.toLowerCase() === required.toLowerCase()
      );

      if (skill) {
        totalScore += this.levelScores[skill.level];
        matchedSkills++;
      }
    }

    // Penalize missing skills
    const missingPenalty = (requiredSkills.length - matchedSkills) * 20;

    return Math.max(0, Math.round(totalScore / requiredSkills.length - missingPenalty));
  }

  findBestMatch(members: TeamMember[], requiredSkills: string[]): TeamMember | null {
    let bestMatch: TeamMember | null = null;
    let bestScore = 0;

    for (const member of members) {
      const score = this.calculateMatch(member, requiredSkills);
      const availableCapacity = member.maxCapacity - member.currentWorkload;

      // Consider both skill match and availability
      const adjustedScore = score * (availableCapacity > 0 ? 1 : 0.5);

      if (adjustedScore > bestScore) {
        bestScore = adjustedScore;
        bestMatch = member;
      }
    }

    return bestMatch;
  }
}

// ============================================
// 3. Workload Balancer
// ============================================

class WorkloadBalancer {
  balance(
    members: TeamMember[],
    tasks: TestTask[],
    assignments: Map<string, string> // taskId -> memberId
  ): Map<string, number> {
    const workloads = new Map<string, number>();

    // Initialize workloads
    for (const member of members) {
      workloads.set(member.id, member.currentWorkload);
    }

    // Add task hours
    for (const task of tasks) {
      const assigneeId = assignments.get(task.id);
      if (assigneeId) {
        const current = workloads.get(assigneeId) || 0;
        workloads.set(assigneeId, current + task.estimatedHours);
      }
    }

    return workloads;
  }

  findOverallocated(members: TeamMember[], workloads: Map<string, number>): string[] {
    const overallocated: string[] = [];

    for (const member of members) {
      const workload = workloads.get(member.id) || 0;
      if (workload > member.maxCapacity) {
        overallocated.push(member.id);
      }
    }

    return overallocated;
  }

  findUnderutilized(members: TeamMember[], workloads: Map<string, number>, threshold = 0.5): string[] {
    const underutilized: string[] = [];

    for (const member of members) {
      const workload = workloads.get(member.id) || 0;
      const utilization = workload / member.maxCapacity;
      if (utilization < threshold) {
        underutilized.push(member.id);
      }
    }

    return underutilized;
  }

  suggestRebalancing(
    members: TeamMember[],
    tasks: TestTask[],
    assignments: Map<string, string>
  ): RebalancingSuggestion[] {
    const suggestions: RebalancingSuggestion[] = [];
    const workloads = this.balance(members, tasks, assignments);
    const overallocated = this.findOverallocated(members, workloads);
    const underutilized = this.findUnderutilized(members, workloads);

    for (const overMemberId of overallocated) {
      const overMember = members.find(m => m.id === overMemberId);
      if (!overMember) continue;

      // Find tasks that could be moved
      const memberTasks = tasks.filter(t => assignments.get(t.id) === overMemberId);

      for (const task of memberTasks) {
        // Find underutilized member with matching skills
        for (const underMemberId of underutilized) {
          const underMember = members.find(m => m.id === underMemberId);
          if (!underMember) continue;

          const matcher = new SkillMatcher();
          const skillMatch = matcher.calculateMatch(underMember, task.requiredSkills);

          if (skillMatch >= 50) {
            suggestions.push({
              taskId: task.id,
              fromMemberId: overMemberId,
              toMemberId: underMemberId,
              reason: `Rebalance workload: ${overMember.name} is overallocated`,
              skillMatch,
            });
          }
        }
      }
    }

    return suggestions;
  }
}

interface RebalancingSuggestion {
  taskId: string;
  fromMemberId: string;
  toMemberId: string;
  reason: string;
  skillMatch: number;
}

// ============================================
// 4. Resource Allocator
// ============================================

class ResourceAllocator {
  private skillMatcher: SkillMatcher;
  private workloadBalancer: WorkloadBalancer;

  constructor() {
    this.skillMatcher = new SkillMatcher();
    this.workloadBalancer = new WorkloadBalancer();
  }

  allocate(
    projectName: string,
    members: TeamMember[],
    tasks: TestTask[],
    environments: TestEnvironment[]
  ): ResourceAllocation {
    const assignments: TaskAssignment[] = [];
    const environmentBookings: EnvironmentBooking[] = [];
    const taskAssignments = new Map<string, string>();
    const conflicts: AllocationConflict[] = [];

    // Sort tasks by priority
    const sortedTasks = [...tasks].sort((a, b) => {
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    // Assign tasks to members
    for (const task of sortedTasks) {
      const assignment = this.assignTask(task, members, taskAssignments);

      if (assignment) {
        assignments.push(assignment);
        taskAssignments.set(task.id, assignment.assigneeId);

        // Update member workload
        const member = members.find(m => m.id === assignment.assigneeId);
        if (member) {
          member.currentWorkload += task.estimatedHours;
        }
      } else {
        conflicts.push({
          type: 'skill_mismatch',
          description: `No suitable assignee for task: ${task.name}`,
          affectedResources: [task.id],
          severity: task.priority === 'critical' ? 'high' : 'medium',
          suggestion: 'Consider training team members or hiring',
        });
      }

      // Book environment if needed
      if (task.environmentNeeds.length > 0) {
        const booking = this.bookEnvironment(task, environments);
        if (booking) {
          environmentBookings.push(booking);
        } else {
          conflicts.push({
            type: 'environment_unavailable',
            description: `No available environment for task: ${task.name}`,
            affectedResources: [task.id, ...task.environmentNeeds],
            severity: 'medium',
            suggestion: 'Schedule task for different time or provision new environment',
          });
        }
      }
    }

    // Calculate workload summary
    const workloads = this.workloadBalancer.balance(members, tasks, taskAssignments);
    const workloadSummary = this.calculateWorkloadSummary(members, workloads, taskAssignments, tasks);

    // Check for overallocation
    for (const memberId of workloadSummary.overallocated) {
      const member = members.find(m => m.id === memberId);
      conflicts.push({
        type: 'overallocation',
        description: `${member?.name} is overallocated`,
        affectedResources: [memberId],
        severity: 'high',
        suggestion: 'Redistribute tasks or extend timeline',
      });
    }

    // Generate recommendations
    const recommendations = this.generateRecommendations(workloadSummary, conflicts);

    return {
      id: `ALLOC-${Date.now()}`,
      projectName,
      createdAt: new Date(),
      assignments,
      environmentSchedule: environmentBookings,
      workloadSummary,
      conflicts,
      recommendations,
    };
  }

  private assignTask(
    task: TestTask,
    members: TeamMember[],
    existingAssignments: Map<string, string>
  ): TaskAssignment | null {
    // Find available members
    const availableMembers = members.filter(m =>
      m.currentWorkload + task.estimatedHours <= m.maxCapacity * 1.2 // Allow 20% overflow
    );

    if (availableMembers.length === 0) {
      // Try all members if none available
      const bestMatch = this.skillMatcher.findBestMatch(members, task.requiredSkills);
      if (bestMatch) {
        return this.createAssignment(task, bestMatch);
      }
      return null;
    }

    const bestMatch = this.skillMatcher.findBestMatch(availableMembers, task.requiredSkills);
    if (!bestMatch) return null;

    return this.createAssignment(task, bestMatch);
  }

  private createAssignment(task: TestTask, member: TeamMember): TaskAssignment {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setHours(endDate.getHours() + task.estimatedHours);

    return {
      taskId: task.id,
      taskName: task.name,
      assigneeId: member.id,
      assigneeName: member.name,
      startDate,
      endDate,
      allocatedHours: task.estimatedHours,
      skillMatch: this.skillMatcher.calculateMatch(member, task.requiredSkills),
    };
  }

  private bookEnvironment(task: TestTask, environments: TestEnvironment[]): EnvironmentBooking | null {
    // Find matching environment
    const matchingEnv = environments.find(e =>
      task.environmentNeeds.includes(e.type) &&
      e.availability.currentUsage < e.capacity
    );

    if (!matchingEnv) return null;

    const startTime = new Date();
    const endTime = new Date();
    endTime.setHours(endTime.getHours() + task.estimatedHours);

    return {
      environmentId: matchingEnv.id,
      environmentName: matchingEnv.name,
      taskId: task.id,
      startTime,
      endTime,
      estimatedCost: matchingEnv.cost * task.estimatedHours,
    };
  }

  private calculateWorkloadSummary(
    members: TeamMember[],
    workloads: Map<string, number>,
    assignments: Map<string, string>,
    tasks: TestTask[]
  ): WorkloadSummary {
    const byMember: MemberWorkload[] = [];
    let totalHours = 0;

    for (const member of members) {
      const allocatedHours = workloads.get(member.id) || 0;
      const utilization = (allocatedHours / member.maxCapacity) * 100;
      const memberTasks = tasks
        .filter(t => assignments.get(t.id) === member.id)
        .map(t => t.name);

      byMember.push({
        memberId: member.id,
        memberName: member.name,
        allocatedHours,
        capacity: member.maxCapacity,
        utilization,
        tasks: memberTasks,
      });

      totalHours += allocatedHours;
    }

    const averageUtilization = byMember.reduce((sum, m) => sum + m.utilization, 0) / byMember.length;

    return {
      byMember,
      totalHours,
      averageUtilization,
      overallocated: byMember.filter(m => m.utilization > 100).map(m => m.memberId),
      underutilized: byMember.filter(m => m.utilization < 50).map(m => m.memberId),
    };
  }

  private generateRecommendations(
    summary: WorkloadSummary,
    conflicts: AllocationConflict[]
  ): AllocationRecommendation[] {
    const recommendations: AllocationRecommendation[] = [];
    let priority = 1;

    if (summary.overallocated.length > 0) {
      recommendations.push({
        priority: priority++,
        recommendation: 'Redistribute tasks from overallocated members',
        impact: 'Prevent burnout and missed deadlines',
        effort: 'medium',
      });
    }

    if (summary.underutilized.length > 0) {
      recommendations.push({
        priority: priority++,
        recommendation: 'Assign more tasks to underutilized members',
        impact: 'Better resource utilization',
        effort: 'low',
      });
    }

    if (conflicts.some(c => c.type === 'skill_mismatch')) {
      recommendations.push({
        priority: priority++,
        recommendation: 'Provide training for missing skills',
        impact: 'Improve team capability',
        effort: 'high',
      });
    }

    return recommendations;
  }
}

// ============================================
// 5. Example Usage
// ============================================

async function exampleResourceAllocation() {
  console.log('='.repeat(50));
  console.log('👥 AI RESOURCE ALLOCATION');
  console.log('='.repeat(50));

  const allocator = new ResourceAllocator();

  const members: TeamMember[] = [
    {
      id: 'M1',
      name: 'Alice',
      role: 'senior',
      skills: [
        { name: 'Playwright', level: 'expert', yearsExperience: 3 },
        { name: 'API Testing', level: 'proficient', yearsExperience: 2 },
      ],
      availability: { hoursPerWeek: 40, unavailableDates: [], preferredTasks: [] },
      currentWorkload: 10,
      maxCapacity: 40,
    },
    {
      id: 'M2',
      name: 'Bob',
      role: 'mid',
      skills: [
        { name: 'Playwright', level: 'proficient', yearsExperience: 1 },
        { name: 'Manual Testing', level: 'expert', yearsExperience: 4 },
      ],
      availability: { hoursPerWeek: 40, unavailableDates: [], preferredTasks: [] },
      currentWorkload: 5,
      maxCapacity: 40,
    },
    {
      id: 'M3',
      name: 'Carol',
      role: 'junior',
      skills: [
        { name: 'Manual Testing', level: 'familiar', yearsExperience: 0.5 },
      ],
      availability: { hoursPerWeek: 40, unavailableDates: [], preferredTasks: [] },
      currentWorkload: 0,
      maxCapacity: 40,
    },
  ];

  const tasks: TestTask[] = [
    { id: 'T1', name: 'Login E2E Tests', type: 'automated', requiredSkills: ['Playwright'], estimatedHours: 16, priority: 'critical', environmentNeeds: ['staging'] },
    { id: 'T2', name: 'API Contract Tests', type: 'automated', requiredSkills: ['API Testing'], estimatedHours: 12, priority: 'high', environmentNeeds: [] },
    { id: 'T3', name: 'Checkout Flow Tests', type: 'automated', requiredSkills: ['Playwright'], estimatedHours: 20, priority: 'critical', environmentNeeds: ['staging'] },
    { id: 'T4', name: 'Exploratory Testing', type: 'exploratory', requiredSkills: ['Manual Testing'], estimatedHours: 8, priority: 'medium', environmentNeeds: [] },
  ];

  const environments: TestEnvironment[] = [
    {
      id: 'E1',
      name: 'Staging',
      type: 'staging',
      capacity: 5,
      availability: { schedule: {} as WeeklySchedule, maintenanceWindows: [], currentUsage: 2 },
      cost: 10,
    },
  ];

  const allocation = allocator.allocate('E-Commerce Platform', members, tasks, environments);

  console.log('\n1️⃣ Task Assignments:');
  allocation.assignments.forEach(a =>
    console.log(`   - ${a.taskName} → ${a.assigneeName} (${a.skillMatch}% match)`)
  );

  console.log('\n2️⃣ Workload Summary:');
  allocation.workloadSummary.byMember.forEach(m =>
    console.log(`   - ${m.memberName}: ${m.allocatedHours}h / ${m.capacity}h (${m.utilization.toFixed(0)}%)`)
  );

  console.log('\n3️⃣ Conflicts:');
  if (allocation.conflicts.length === 0) {
    console.log('   No conflicts detected');
  } else {
    allocation.conflicts.forEach(c =>
      console.log(`   - [${c.severity}] ${c.description}`)
    );
  }

  console.log('\n4️⃣ Recommendations:');
  allocation.recommendations.forEach(r =>
    console.log(`   ${r.priority}. ${r.recommendation}`)
  );
}

/**
 * EXERCISE:
 * 1. Add calendar integration
 * 2. Implement skill gap analysis
 * 3. Create resource forecasting
 * 4. Add cost optimization
 * 5. Integrate with HR systems
 */

/**
 * CODING QUESTIONS & SOLUTIONS:
 *
 * Q1: How do you handle skill gaps?
 * A1: Identify missing skills, suggest training,
 *     pair junior with senior members, or
 *     recommend hiring/contracting.
 *
 * Q2: How do you optimize resource utilization?
 * A2: Balance workloads across team, consider
 *     skill matches, avoid overallocation, and
 *     use capacity planning.
 */

/**
 * LEARNING:
 * - Skill matching improves quality
 * - Workload balancing prevents burnout
 * - Environment scheduling avoids conflicts
 * - Recommendations guide improvements
 *
 * ONE LINER:
 * "Resource allocation: Right people, right tasks, right time."
 */

export { ResourceAllocator, SkillMatcher, WorkloadBalancer };
