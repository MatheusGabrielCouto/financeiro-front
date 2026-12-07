export type InstallmentStatus = "PAY" | "SCHEDULE"

export type RecurrenceType = "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY"

export type TransactionType = "DEBIT" | "CREDIT" | "PAY"

export type User = {
  id: string
  name: string
  email: string
  amount: number
  createdAt?: string
  totpEnabled?: boolean
}

export type Category = {
  id: string
  title: string
  description?: string
  icon?: string | null
  color?: string | null
  parentId?: string | null
  userId?: string | null
  createdAt?: string
  children?: Category[]
}

export type Installment = {
  id: string
  value: number
  status: InstallmentStatus
  order: number
  dateTransaction: string
  debtId: string
}

export type CreateInstallmentBody = {
  debtId: string
  value: number
  date: string
}

export type UpdateInstallmentBody = {
  value?: number
  date?: string
}

export type InterestRateType = "MONTHLY" | "DAILY"

export type DebtAttachment = {
  id: string
  debtId: string
  installmentId: string | null
  originalName: string
  sizeBytes: number
  createdAt: string
}

export type DebtAttachmentScope = "installment" | "debt"

export type ResolvedDebtAttachment = {
  id: string
  debtId: string
  originalName: string
  scope: DebtAttachmentScope
}

export type Debt = {
  id: string
  title: string
  description: string
  interestRate: number
  interestRateType?: InterestRateType
  recurrence: RecurrenceType
  userId: string
  categoryId: string | null
  category?: Category | null
  installments: Installment[]
  attachments?: DebtAttachment[]
  createdAt?: string
}

export type MonthInstallment = Installment & {
  totalInstallments: number
  attachment?: ResolvedDebtAttachment | null
  debt: {
    title: string
    description: string
    createdAt: string
    interestRate?: number
    interestRateType?: InterestRateType
  }
}

export type DetailsSummary = {
  recurringIncome: number
  outrasEntradas: number
  totalIncomeFromTransactions: number
  totalIncome: number
  recurringPayments: number
  debts: number
  plannedExpenses?: number
  plannedExpensesOpen?: number
  caixinhaDeposits: number
  caixinhaWithdrawals: number
  caixinhaNetInMonth: number
  caixinhaTotal: number
  investmentAportes?: number
  investmentAportesPaid?: number
  investmentAportesOpen?: number
  investmentWithdrawals?: number
  investmentNetInMonth?: number
  investmentTotal?: number
  otherExpenses?: number
  netStructural?: number
  netExpected: number
  totalExpenses: number
  balanceAfterExpenses: number
}

export type DebtBreakdownItem = {
  id: string
  debtTitle: string
  value: number
  date: string
  paidAt?: string | null
  status: InstallmentStatus
  interestRate?: number
  interestRateType?: InterestRateType
}

export type RecurringPaymentBreakdownItem = {
  id: string
  title: string
  value: number
  dayOfMonth: number
  paidThisMonth: boolean
}

export type RecurringIncomeBreakdownItem = {
  id: string
  title: string
  value: number
  dayOfMonth: number
}

export type ExpenseByCategoryItem = {
  id: string
  title: string
  total: number
}

export type DebtProjectionItem = {
  debtId: string
  title: string
  recurrence: string
  remainingInstallments: number
  remainingValue: number
  averageInstallmentValue: number
  lastInstallmentDate: string
  monthsToComplete: number
  suggestedMonthlyPayment: number
}

export type PlannedExpenseStatus = "SCHEDULED" | "PAID" | "CANCELLED"

export type PlannedExpense = {
  id: string
  title: string
  notes: string
  value: number
  dueDate: string
  status: PlannedExpenseStatus
  paidAt: string | null
  transactionId: string | null
  userId: string
  categoryId: string | null
  category: { id: string; title: string } | null
  createdAt: string
  updatedAt: string
}

export type PlannedExpenseBreakdownItem = {
  id: string
  title: string
  notes: string
  value: number
  dueDate: string
  status: PlannedExpenseStatus
  paidAt: string | null
  category: { id: string; title: string } | null
}

export type CreatePlannedExpenseBody = {
  title: string
  notes?: string
  value: number
  dueDate: string
  categoryId?: string | null
}

export type PaymentReminderStatus = "OPEN" | "DONE"
export type PaymentReminderPriority = "LOW" | "MEDIUM" | "HIGH"

export type PaymentReminder = {
  id: string
  title: string
  notes: string
  value: number
  priority: PaymentReminderPriority
  status: PaymentReminderStatus
  doneAt: string | null
  userId: string
  categoryId: string | null
  category: { id: string; title: string } | null
  createdAt: string
  updatedAt: string
}

export type CreatePaymentReminderBody = {
  title: string
  notes?: string
  value: number
  priority?: PaymentReminderPriority
  categoryId?: string | null
}

export type Routine = {
  id: string
  title: string
  notes: string
  color: string
  weekdays: number[]
  archivedAt: string | null
  createdAt: string
  updatedAt: string
}

export type RoutineToday = Routine & {
  date: string
  checkedToday: boolean
}

export type RoutineOverviewItem = {
  id: string
  title: string
  color: string
  weekdays: number[]
  expectedDays: number
  completedDays: number
  adherencePct: number
  currentStreak: number
  bestStreak: number
}

export type RoutineDailySeriesItem = {
  date: string
  expected: number
  completed: number
}

export type RoutineOverviewResponse = {
  month: number
  year: number
  activeRoutines: number
  overallAdherencePct: number
  perfectDays: number
  bestCurrentStreak: number
  routines: RoutineOverviewItem[]
  dailySeries: RoutineDailySeriesItem[]
}

export type CreateRoutineBody = {
  title: string
  notes?: string
  color?: string
  weekdays?: number[]
}

export type UpdateRoutineBody = {
  title?: string
  notes?: string
  color?: string
  weekdays?: number[]
}

export type JournalEntry = {
  id: string
  content: string
  mood: number | null
  date: string
  createdAt: string
  updatedAt: string
}

export type UpsertJournalEntryBody = {
  content: string
  mood?: number | null
}

export type Notebook = {
  id: string
  title: string
  emoji: string
  color: string
  sortOrder: number
  pageCount: number
  createdAt: string
  updatedAt: string
}

export type NotebookPageSummary = {
  id: string
  title: string
  sortOrder: number
  updatedAt: string
}

export type NotebookWithPages = {
  id: string
  title: string
  emoji: string
  color: string
  pages: NotebookPageSummary[]
}

export type NotebookMark = {
  id: string
  pageId: string
  snippet: string
  createdAt: string
}

export type NotebookPage = {
  id: string
  title: string
  content: string
  sortOrder: number
  updatedAt: string
  marks: NotebookMark[]
}

export type CreateNotebookBody = {
  title: string
  emoji?: string
  color?: string
}

export type UpdateNotebookBody = {
  title?: string
  emoji?: string
  color?: string
}

export type CreateNotebookPageBody = {
  title?: string
}

export type UpdateNotebookPageBody = {
  title?: string
  content?: string
}

export type CreateNotebookMarkBody = {
  markId: string
  snippet: string
}

export type PersonalGoal = {
  id: string
  title: string
  unit: string
  target: number
  current: number
  progressPct: number
  archivedAt: string | null
  createdAt: string
  updatedAt: string
}

export type PersonalGoalEntry = {
  id: string
  amount: number
  date: string
  createdAt: string
}

export type CreatePersonalGoalBody = {
  title: string
  unit: string
  target: number
}

export type UpdatePersonalGoalBody = {
  title?: string
  unit?: string
  target?: number
}

export type AddPersonalGoalEntryBody = {
  amount: number
  date?: string
}

export type MedicineStatus = "expired" | "expiring_soon" | "ok"

export type Medicine = {
  id: string
  name: string
  quantity: number
  unit: string
  purpose: string[]
  expirationMonth: number
  expirationYear: number
  notes: string
  status: MedicineStatus
  isLowStock: boolean
  createdAt: string
  updatedAt: string
}

export type CreateMedicineBody = {
  name: string
  quantity: number
  unit?: string
  purpose?: string[]
  expirationMonth: number
  expirationYear: number
  notes?: string
}

export type UpdateMedicineBody = Partial<CreateMedicineBody>

export type AdjustMedicineQuantityBody = {
  delta: number
}

export type RecipeDifficulty = "EASY" | "MEDIUM" | "HARD"

export type RecipeCategory = {
  id: string
  name: string
  emoji: string
  color: string
  sortOrder: number
  recipeCount: number
  createdAt: string
  updatedAt: string
}

export type RecipeCategorySummary = {
  id: string
  name: string
  emoji: string
  color: string
}

export type RecipeIngredient = {
  id: string
  name: string
  quantity: string | null
  unit: string | null
  groupLabel: string | null
  sortOrder: number
}

export type RecipeStep = {
  id: string
  instruction: string
  timerMinutes: number | null
  sortOrder: number
}

export type RecipePhoto = {
  id: string
  url: string
  caption: string
  sortOrder: number
  createdAt: string
}

export type RecipeNote = {
  id: string
  content: string
  createdAt: string
  updatedAt: string
}

export type RecipeListItem = {
  id: string
  slug: string
  title: string
  description: string
  servings: number | null
  prepMinutes: number | null
  cookMinutes: number | null
  difficulty: RecipeDifficulty | null
  categoryId: string | null
  category: RecipeCategorySummary | null
  coverPhotoUrl: string | null
  archivedAt: string | null
  isFavorite: boolean
  timesCooked: number
  lastCookedAt?: string | null
  createdAt: string
  updatedAt: string
}

export type Recipe = RecipeListItem & {
  coverPhotoId: string | null
  ingredients: RecipeIngredient[]
  steps: RecipeStep[]
  photos: RecipePhoto[]
  notes: RecipeNote[]
}

export type RecipeCookSession = {
  id: string
  recipeId: string
  status: "IN_PROGRESS" | "COMPLETED" | "ABANDONED"
  checkedIngredientIds: string[]
  checkedStepIds: string[]
  startedAt: string
  completedAt: string | null
}

export type RecipeCookHistoryItem = {
  id: string
  sessionId: string
  completedAt: string
  durationMinutes: number | null
}

export type RecipeIngredientInput = {
  name: string
  quantity?: string | null
  unit?: string | null
  groupLabel?: string | null
  sortOrder?: number
}

export type RecipeStepInput = {
  instruction: string
  timerMinutes?: number | null
  sortOrder?: number
}

export type CreateRecipeCategoryBody = {
  name: string
  emoji?: string
  color?: string
}

export type UpdateRecipeCategoryBody = Partial<CreateRecipeCategoryBody>

export type CreateRecipeBody = {
  title: string
  slug?: string | null
  upsert?: boolean
  description?: string
  servings?: number | null
  prepMinutes?: number | null
  cookMinutes?: number | null
  difficulty?: RecipeDifficulty | null
  categoryId?: string | null
  ingredients?: RecipeIngredientInput[]
  steps?: RecipeStepInput[]
}

export type UpdateRecipeBody = Partial<CreateRecipeBody> & {
  coverPhotoId?: string | null
}

export type RecipeShoppingListRecipeRef = {
  id: string
  title: string
}

export type RecipeShoppingListItem = {
  id: string
  name: string
  quantity: string | null
  unit: string | null
  checked: boolean
  sortOrder: number
  sourceRecipeIds: string[]
}

export type RecipeShoppingListSummary = {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  recipeCount: number
  itemCount: number
  checkedCount: number
  recipes: RecipeShoppingListRecipeRef[]
}

export type RecipeShoppingList = RecipeShoppingListSummary & {
  items: RecipeShoppingListItem[]
}

export type RecipeShoppingListPreview = {
  recipes: RecipeShoppingListRecipeRef[]
  items: Array<{
    name: string
    quantity: string | null
    unit: string | null
    sourceRecipeIds: string[]
    sortOrder: number
  }>
}

export type StudySubject = {
  id: string
  title: string
  color: string
  weeklyGoalHours: number
  weekMinutes: number
  weekProgressPct: number
  archivedAt: string | null
  createdAt: string
  updatedAt: string
}

export type StudySession = {
  id: string
  durationMinutes: number
  skill: string
  topic: string
  date: string
  createdAt: string
}

export type CreateStudySubjectBody = {
  title: string
  color?: string
  weeklyGoalHours: number
}

export type UpdateStudySubjectBody = {
  title?: string
  color?: string
  weeklyGoalHours?: number
}

export type LogStudySessionBody = {
  durationMinutes: number
  skill?: string
  topic?: string
  date?: string
}

export type UpdateStudySessionBody = {
  skill?: string
  topic?: string
}

export type LogStudySessionResponse = {
  session: StudySession
  subject: StudySubject
}

export type CaixinhaBreakdownItem = {
  id: string
  type: "deposit" | "withdrawal"
  value: number
  message: string
  createdAt: string
}

export type InvestmentStatus = "ACTIVE" | "PAUSED" | "COMPLETED"

export type InvestmentPlanMode = "MONTHLY_TERM" | "TARGET_MONTHLY" | "TARGET_TERM"

export type InvestmentContribution = {
  id: string
  investmentId: string
  order: number
  dueDate: string
  plannedAmount: number
  status: InstallmentStatus
  projectedYield: number
  projectedBalance: number
  actualYield: number | null
  actualBalanceAfter: number | null
  paidAt: string | null
  createdAt: string
}

export type Investment = {
  id: string
  name: string
  notes: string
  planMode: InvestmentPlanMode
  monthlyAmount: number
  months: number
  targetAmount: number | null
  monthlyRate: number
  dayOfMonth: number
  startDate: string
  initialAmount: number
  currentAmount: number
  totalContributed: number
  totalYield: number
  lastYieldAt: string | null
  status: InvestmentStatus
  userId: string
  categoryId: string | null
  category?: Category | null
  contributions: InvestmentContribution[]
  createdAt: string
  updatedAt: string
  paidCount: number
  remainingCount: number
  nextContribution: {
    id?: string
    dueDate: string
    plannedAmount: number
  } | null
  projectedFinal: number
  progress: number
  annualRate: number
}

export type InvestmentContributionBreakdownItem = {
  id: string
  investmentId: string
  title: string
  value: number
  dueDate: string
  status: InstallmentStatus
  order: number
  totalInstallments: number
  monthlyRate: number
}

export type CreateInvestmentBody = {
  name: string
  notes?: string
  planMode: InvestmentPlanMode
  monthlyAmount?: number
  months?: number
  years?: number
  targetAmount?: number | null
  monthlyRate: number
  initialAmount?: number
  dayOfMonth?: number
  startDate?: string
  categoryId?: string | null
}

export type UpdateInvestmentBody = {
  name?: string
  notes?: string
  monthlyRate?: number
  monthlyAmount?: number
  status?: InvestmentStatus
  categoryId?: string | null
  targetAmount?: number | null
}

export type MonthDetails = {
  period: {
    month: number
    year: number
    label: string
  }
  summary: DetailsSummary
  recurringIncomeBreakdown?: RecurringIncomeBreakdownItem[]
  recurringPaymentsBreakdown?: RecurringPaymentBreakdownItem[]
  debtsBreakdown: DebtBreakdownItem[]
  plannedExpensesBreakdown?: PlannedExpenseBreakdownItem[]
  expensesByCategory?: ExpenseByCategoryItem[]
  debtProjections?: DebtProjectionItem[]
  caixinhaBreakdown?: CaixinhaBreakdownItem[]
  investmentContributionsBreakdown?: InvestmentContributionBreakdownItem[]
}

export type AmountResponse = {
  amount: number
}

export type SessionResponse = {
  access_token: string
  refresh_token: string
  expires_at: string
  user: User
}

export type TwoFactorChallengeResponse = {
  requires_2fa: true
  challenge_token: string
}

export type LoginApiResponse =
  | { user: User }
  | TwoFactorChallengeResponse

export type TwoFactorSetupResponse = {
  secret: string
  otpauthUrl: string
  qrCode: string
}

export type RefreshResponse = {
  access_token: string
  user: User
}

export type CreateDebtManualBody = {
  title: string
  description: string | null
  interestRate?: number
  interestRateType?: InterestRateType
  installments: Array<{
    value: number
    status: InstallmentStatus
    date: string
  }>
}

export type CreateDebtRecurrenceBody = {
  title: string
  description: string | null
  interestRate?: number
  interestRateType?: InterestRateType
  value: number
  installmentsCount: number
  recurrence: RecurrenceType
  dayOfMonth?: string
  dayOfWeek?: number
  month?: number
}

export type PlannedDebtStatus = "DRAFT" | "CONSOLIDATED"

export type PlannedDebtMonthCell = {
  month: number
  value: number
  cellId: string | null
}

export type PlannedDebtLineSource =
  | "PLANNED"
  | "RECURRING_PAYMENT"
  | "PLANNED_EXPENSE"
  | "DEBT"

export type PlannedDebtLine = {
  id: string
  title: string
  notes: string
  year: number
  dueDay: number
  sortOrder: number
  interestRate: number
  interestRateType: InterestRateType
  status: PlannedDebtStatus
  consolidatedDebtId: string | null
  userId: string
  createdAt: string
  updatedAt: string
  months: PlannedDebtMonthCell[]
  total: number
  locked?: boolean
  source?: PlannedDebtLineSource
  sourceId?: string
}

export type PlannedDebtSalary = {
  id: string
  title: string
  value: number
}

export type PlannedDebtRecurringPayment = {
  id: string
  title: string
  value: number
  dayOfMonth: number
}

export type PlannedDebtWorkbook = {
  year: number
  lines: PlannedDebtLine[]
  salaries: PlannedDebtSalary[]
  recurringPayments?: PlannedDebtRecurringPayment[]
  monthlySalary: number
  monthTotals: number[]
  surplus: number[]
  yearExpenseTotal: number
  yearSurplus: number
}

export type CreatePlannedDebtLineBody = {
  title: string
  notes?: string
  year: number
  dueDay?: number
  interestRate?: number
  interestRateType?: InterestRateType
  cells?: Array<{ month: number; value: number }>
}

export type UpdatePlannedDebtLineBody = {
  title?: string
  notes?: string
  dueDay?: number
  sortOrder?: number
  interestRate?: number
  interestRateType?: InterestRateType
}

export type Transaction = {
  id: string
  value: number
  message: string
  isRecurring: boolean
  userId: string
  jointAccountId: string | null
  type: TransactionType
  createdAt: string
  categories: Category[]
}

export type CreateTransactionBody = {
  message: string
  value: number
  type: TransactionType
  categories?: string[]
}

export type RecurringPayment = {
  id: string
  title: string
  value: number
  dayOfMonth: number
  lastProcessedAt: string | null
  /** "YYYY-MM" do mês em que a cobrança começa; null = vale desde sempre. */
  startMonth?: string | null
  userId: string
  categoryId: string | null
  createdAt: string
  category?: Category | null
}

export type RecurringIncome = {
  id: string
  title: string
  value: number
  dayOfMonth: number
  lastProcessedAt: string | null
  createdAt: string
  userId?: string
}

export type CreateRecurringPaymentBody = {
  title: string
  value: number
  dayOfMonth: number
  categoryId?: string | null
  /** "YYYY-MM": mês em que a cobrança começa. */
  startMonth?: string | null
}

export type CreateRecurringIncomeBody = {
  title: string
  value: number
  dayOfMonth: number
}

export type CreateCategoryBody = {
  title: string
  description?: string | null
  icon?: string | null
  color?: string | null
  parentId?: string | null
}

export type BudgetItem = {
  id: string
  categoryId: string
  categoryTitle: string
  amount: number
  spent: number
  remaining: number
  percentageUsed: number
  month: number
  year: number
}

export type UpsertBudgetBody = {
  categoryId: string
  month: number
  year: number
  amount: number
}

export type ExpensesByCategoryResponse = {
  period: { months: number; startDate: string; endDate: string }
  total: number
  byCategory: Array<{
    id: string
    title: string
    total: number
    percentage: number
  }>
}

export type ExpensesByMonthResponse = {
  period: { months: number; startDate: string; endDate: string }
  byMonth: Array<{ label: string; total: number }>
}

export type EvolutionResponse = {
  period: { months: number; startDate: string; endDate: string }
  monthly: Array<{
    label: string
    month: number
    year: number
    income: number
    expenses: number
    net: number
  }>
}

export type FuturePurchase = {
  id: string
  name: string
  value: number
  valueAdded: number
  dateAcquisition: string
  image?: string | null
  userId: string
  createdAt?: string
}

export type FuturePurchaseProjection = {
  id: string
  name: string
  value: number
  valueAdded: number
  remainingValue: number
  dateAcquisition: string
  suggestedMonthlyToReachByDate: number
  averageMonthlyDeposit: number
  projectedDate: string | null
  monthsUntilTarget: number
  isGoalReached: boolean
}

export type CreateFuturePurchaseBody = {
  name: string
  value: number
  valueAdded?: number
  dateAcquisition: string
}

export type EmergencyReserve = {
  recommendedReserve: number
  currentReserve: number
  monthlyExpenses: number
  monthsTarget: number
  monthsCovered: number
  progressPercent: number
  message: string
  missing: number
}

export type FinancialScoreBreakdownItem = {
  score: number
  maxScore: number
  description: string
}

export type FinancialScore = {
  score: number
  rating: string
  breakdown: {
    debts: FinancialScoreBreakdownItem & {
      totalDebt: number
      monthlyObligations: number
    }
    expenses: FinancialScoreBreakdownItem & {
      monthlyAverage: number
      variable: number
      recurring: number
      debts: number
    }
    income: FinancialScoreBreakdownItem & {
      monthly: number
    }
    reserve: FinancialScoreBreakdownItem & {
      amount: number
      monthsOfReserve: number
    }
  }
  tips: string[]
}

export type SpendingInsights = {
  period: { month: number; year: number; label: string }
  insights: string[]
  averageMonthlySpending: number
  currentMonthSpending: number
  averageBreakdown: {
    variable: number
    recurring: number
    installments: number
    plannedExpenses?: number
    card?: number
  }
  currentBreakdown: {
    variable: number
    recurring: number
    installments: number
    plannedExpenses?: number
    card?: number
  }
  categoryAlerts: Array<{
    categoryId: string
    categoryTitle: string
    currentSpent: number
    averageSpent: number
    percentageIncrease: number
    message: string
  }>
  monthsAnalyzed: number
  tips: string[]
}

export type InstallmentSimulationBody = {
  name: string
  installments: number
  totalValue: number
}

export type InstallmentSimulationResult = {
  simulation: {
    name: string
    installments: number
    monthlyPayment: number
    totalValue: number
  }
  impact: {
    percentOfIncome: number
    description: string
  }
  userSituation: {
    monthlyIncome: number
    monthlyObligations: number
    monthlyExpenses: number
    monthlySurplus: number
    surplusAfterParcel: number
    totalDebt: number
    financialScore: number
  }
  monthlyBreakdown: Array<{
    month: number
    year: number
    label: string
    obligations: number
    newParcel: number
    expenses: number
    surplus: number
    surplusWithParcel: number
  }>
  recommendation: {
    status: "approved" | "caution" | "rejected"
    canAfford: boolean
    message: string
  }
}

export type DueAlert = {
  id: string
  title: string
  value: number
  dueDate: string
  kind: "installment" | "recurring" | "planned_expense" | "investment"
  urgency: "overdue" | "today" | "tomorrow" | "week"
  href: string
}

export type InsightAlert = {
  id: string
  title: string
  description: string
  tone: "warning" | "danger" | "accent"
  href: string
}

export type DebtPlannerDebt = {
  id: string
  title: string
  remainingValue: number
  minPayment: number
  interestRate: number
}

export type DebtPlannerPayoffItem = {
  title: string
  month: number
}

export type DebtPlannerMonthlyBreakdown = {
  month: number
  paid: number
  remaining: number
}

export type DebtPlannerMethod = {
  monthsToComplete: number
  payoffOrder: DebtPlannerPayoffItem[]
  monthlyBreakdown: DebtPlannerMonthlyBreakdown[]
  description: string
}

export type DebtPlannerResponse = {
  totalDebt: number
  totalMinPayment?: number
  monthlyPayment?: number
  insufficientPayment?: boolean
  warning?: string
  message: string
  debts?: DebtPlannerDebt[]
  snowball: DebtPlannerMethod | null
  avalanche: DebtPlannerMethod | null
}

export type CreditCard = {
  id: string
  name: string
  brand: string | null
  limit: number
  closingDay: number
  dueDay: number
  lastDigits: string | null
  userId: string
  createdAt: string
  updatedAt?: string
}

export type CreateCreditCardBody = {
  name: string
  brand?: string | null
  limit: number
  closingDay: number
  dueDay: number
  lastDigits?: string | null
}

export type CreateCreditCardPurchaseBody = {
  title: string
  description?: string | null
  value: number
  installmentsCount: number
}

export type CreditCardInvoiceItem = {
  id: string
  value: number
  status: InstallmentStatus
  order: number
  dateTransaction: string
  debtTitle: string
  debtDescription: string
  purchaseDate: string
  totalInstallments: number
}

export type CreditCardInvoice = {
  total: number
  installments: CreditCardInvoiceItem[]
  dueDay: number
  closingDay: number
  /** Preenchido quando a fatura do mês veio do PDF do banco */
  imported: ImportedCardInvoice | null
  usesImport: boolean
}

export type ImportedCardInvoice = {
  id: string
  total: number
  dueDate: string
  paid: number
  remaining: number
  isLatest: boolean
  /** Falso quando falta a fatura seguinte para saber quanto foi pago */
  paidKnown: boolean
  paidFromNextInvoice: boolean
  minimumPayment: number | null
  financingMin: number | null
  financingMax: number | null
  installmentOffers: number[]
  payments: Array<{
    id: string
    value: number
    paidAt: string
    debitedBalance: boolean
  }>
}

export type CardInvoicePreview = {
  cardDigits: string
  dueDate: string
  month: number
  year: number
  total: number
  previousPayments: number
  carriedBalance: number
  futureTotal: number
  items: Array<{
    date: string
    description: string
    value: number
    installment: { current: number; total: number } | null
  }>
  charges: Array<{ description: string; value: number }>
  blockingReason: string | null
  /** Fatura mais recente já importada, quando a do PDF é anterior a ela */
  historyBefore: { month: number; year: number } | null
  manualPending: { count: number; total: number }
}

export type CreditCardLimit = {
  limit: number
  used: number
  available: number
}

export type CreditCardRisk = {
  usagePercentage: number
  recommendation: string
}

export type CreditCardStatementPurchase = {
  debtId: string
  title: string
  description: string
  purchaseDate: string
  installments: Array<{
    id: string
    value: number
    status: InstallmentStatus
    order: number
    dateTransaction: string
  }>
  total: number
}

export type CreditCardStatement = {
  purchases: CreditCardStatementPurchase[]
  summary: {
    total: number
    totalPaid: number
    totalPending: number
  }
  period: { month: number; year: number } | null
}

export type ApiErrorBody = {
  message?: string | string[]
  statusCode?: number
  error?: string
}

export type ConnectorAppId = "financeiro" | "delivery" | "controle-animal"

export type ConnectorAppStatus = "up" | "down" | "unconfigured"

export type ConnectorAppResult = {
  id: ConnectorAppId
  label: string
  baseUrl: string
  status: ConnectorAppStatus
  httpStatus: number | null
  latencyMs: number | null
  error: string | null
}

export type ConnectorStatusResponse = {
  checkedAt: string
  apps: ConnectorAppResult[]
}
