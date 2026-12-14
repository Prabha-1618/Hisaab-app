import { Language, PaymentMethod, ThemeId } from '../types/finance';

export interface Translations {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    add: string;
    people: string;
  };
  greetings: {
    morning: string;
    afternoon: string;
    evening: string;
  };
  home: {
    availableBalance: string;
    monthlyBalanceFormula: string;
    income: string;
    expenses: string;
    toReceive: string;
    toPay: string;
    monthlyBudget: string;
    setBudgetPrompt: string;
    budgetOf: string;
    remaining: string;
    overBy: string;
    noBudgetSet: string;
    setBudget: string;
    editBudget: string;
    spendingOverview: string;
    viewReport: string;
    noSpendingYet: string;
    recentTransactions: string;
    viewAll: string;
    noTransactionsMonth: string;
    addFirstTransaction: string;
    previousMonth: string;
    nextMonth: string;
    currentMonth: string;
    transactionsCount: string;
  };
  transactionTypes: {
    expense: string;
    income: string;
    udhaar: string;
    repayment: string;
  };
  add: {
    chooseTitle: string;
    chooseSubtitle: string;
    expenseDesc: string;
    incomeDesc: string;
    udhaarDesc: string;
    addExpense: string;
    editExpense: string;
    addIncome: string;
    editIncome: string;
    addUdhaar: string;
    editUdhaar: string;
    amount: string;
    amountPlaceholder: string;
    description: string;
    descriptionPlaceholder: string;
    category: string;
    dateTime: string;
    date: string;
    paymentMethod: string;
    notes: string;
    notesOptional: string;
    notesPlaceholder: string;
    source: string;
    sourcePlaceholder: string;
    personName: string;
    personNamePlaceholder: string;
    existingPeople: string;
    directionLabel: string;
    givenOption: string;
    givenHint: string;
    borrowedOption: string;
    borrowedHint: string;
    save: string;
    update: string;
    cancel: string;
    delete: string;
    confirmDeleteTitle: string;
    confirmDeleteBody: string;
    confirmDeleteAction: string;
  };
  validation: {
    amountRequired: string;
    amountPositive: string;
    descriptionRequired: string;
    sourceRequired: string;
    personRequired: string;
    dateRequired: string;
    categoryRequired: string;
    repaymentExceedsHint: string;
    invalidBackupFile: string;
  };
  paymentMethods: Record<PaymentMethod, string>;
  people: {
    title: string;
    subtitle: string;
    toReceive: string;
    toPay: string;
    searchPlaceholder: string;
    filterAll: string;
    filterReceive: string;
    filterPay: string;
    filterSettled: string;
    emptyTitle: string;
    emptyBody: string;
    noMatch: string;
    willGiveYou: string;
    youOwe: string;
    settled: string;
    givenLabel: string;
    receivedBackLabel: string;
    borrowedLabel: string;
    repaidLabel: string;
    remainingToReceive: string;
    remainingToPay: string;
    recordRepayment: string;
    settleBalance: string;
    historyTitle: string;
    noHistory: string;
    repaymentModalTitle: string;
    repaymentType: string;
    receivedBackOption: string;
    repaidOption: string;
    repaymentAmount: string;
    repaymentDate: string;
    saveRepayment: string;
    settleConfirmTitle: string;
    settleConfirmBody: string;
    settleConfirmAction: string;
    youGave: string;
    youBorrowed: string;
    theyReturned: string;
    youRepaid: string;
    editEntry: string;
    deleteEntry: string;
  };
  history: {
    title: string;
    searchPlaceholder: string;
    allTypes: string;
    allCategories: string;
    allMonths: string;
    selectedMonthOnly: string;
    emptyTitle: string;
    emptyBody: string;
    resultsCount: string;
  };
  reports: {
    title: string;
    subtitle: string;
    netSavings: string;
    savingsRate: string;
    topCategories: string;
    paymentBreakdown: string;
    budgetHealth: string;
    onTrack: string;
    nearingLimit: string;
    overBudget: string;
    noDataForMonth: string;
    transactionsLabel: string;
    udhaarNote: string;
  };
  settings: {
    title: string;
    language: string;
    languageDesc: string;
    english: string;
    hindi: string;
    appearance: string;
    appearanceDesc: string;
    light: string;
    dark: string;
    theme: string;
    themeDesc: string;
    themes: Record<ThemeId, { name: string; desc: string }>;
    monthlyBudget: string;
    monthlyBudgetDesc: string;
    budgetAmount: string;
    saveBudget: string;
    budgetSaved: string;
    categories: string;
    categoriesDesc: string;
    addCategory: string;
    categoryNameEn: string;
    categoryNameHi: string;
    categoryColor: string;
    categoryIcon: string;
    cannotDeleteLastCategory: string;
    categoryInUseNotice: string;
    backupRestore: string;
    backupRestoreDesc: string;
    downloadBackup: string;
    restoreBackup: string;
    restoreConfirmTitle: string;
    restoreConfirmBody: string;
    restoreSuccess: string;
    exportData: string;
    exportDataDesc: string;
    exportCsv: string;
    exportJson: string;
    about: string;
    aboutDesc: string;
    aboutBody: string;
    localFirstBadge: string;
    versionLabel: string;
    clearAllData: string;
    clearConfirmTitle: string;
    clearConfirmBody: string;
    clearConfirmAction: string;
    dataCleared: string;
  };
  common: {
    close: string;
    back: string;
    edit: string;
    delete: string;
    confirm: string;
    cancel: string;
    today: string;
    saved: string;
    deleted: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Hisaab',
    tagline: 'Calm personal finance & udhaar ledger',
    nav: {
      home: 'Home',
      add: 'Add',
      people: 'People',
    },
    greetings: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
    },
    home: {
      availableBalance: 'Available Balance',
      monthlyBalanceFormula: 'Monthly income minus expenses',
      income: 'Income',
      expenses: 'Expenses',
      toReceive: 'To Receive',
      toPay: 'To Pay',
      monthlyBudget: 'Monthly Budget',
      setBudgetPrompt: 'Set a monthly spending limit to track progress',
      budgetOf: 'of',
      remaining: 'remaining',
      overBy: 'over budget by',
      noBudgetSet: 'No monthly budget set',
      setBudget: 'Set budget',
      editBudget: 'Edit budget',
      spendingOverview: 'Spending Overview',
      viewReport: 'Report',
      noSpendingYet: 'No expenses recorded for this month yet.',
      recentTransactions: 'Recent Transactions',
      viewAll: 'View all',
      noTransactionsMonth: 'No activity recorded for this month.',
      addFirstTransaction: 'Tap + below to record an expense, income, or udhaar.',
      previousMonth: 'Previous month',
      nextMonth: 'Next month',
      currentMonth: 'Current month',
      transactionsCount: 'entries',
    },
    transactionTypes: {
      expense: 'Expense',
      income: 'Income',
      udhaar: 'Udhaar',
      repayment: 'Repayment',
    },
    add: {
      chooseTitle: 'Add to Hisaab',
      chooseSubtitle: 'Choose what you want to record',
      expenseDesc: 'Everyday spending like food, travel, or bills',
      incomeDesc: 'Salary, freelance, refunds, or other earnings',
      udhaarDesc: 'Money given to or borrowed from someone',
      addExpense: 'Add Expense',
      editExpense: 'Edit Expense',
      addIncome: 'Add Income',
      editIncome: 'Edit Income',
      addUdhaar: 'Add Udhaar',
      editUdhaar: 'Edit Udhaar',
      amount: 'Amount (₹)',
      amountPlaceholder: '0',
      description: 'Description',
      descriptionPlaceholder: 'e.g. Groceries, Metro card, Tea',
      category: 'Category',
      dateTime: 'Date & Time',
      date: 'Date',
      paymentMethod: 'Payment Method',
      notes: 'Notes',
      notesOptional: 'Notes (optional)',
      notesPlaceholder: 'Any extra detail...',
      source: 'Source',
      sourcePlaceholder: 'e.g. Monthly salary, Client project',
      personName: "Person's Name",
      personNamePlaceholder: 'e.g. Rahul, Priya',
      existingPeople: 'People in your ledger',
      directionLabel: 'Transaction Direction',
      givenOption: 'Money Given',
      givenHint: 'You lent money (to receive later)',
      borrowedOption: 'Money Borrowed',
      borrowedHint: 'You took money (to pay back later)',
      save: 'Save Entry',
      update: 'Save Changes',
      cancel: 'Cancel',
      delete: 'Delete',
      confirmDeleteTitle: 'Delete this entry?',
      confirmDeleteBody: 'This action will remove the entry and recalculate your balances.',
      confirmDeleteAction: 'Delete Entry',
    },
    validation: {
      amountRequired: 'Please enter an amount.',
      amountPositive: 'Amount must be greater than zero.',
      descriptionRequired: 'Please enter a short description.',
      sourceRequired: 'Please enter the income source.',
      personRequired: "Please enter the person's name.",
      dateRequired: 'Please choose a valid date.',
      categoryRequired: 'Please select a category.',
      repaymentExceedsHint: 'Note: This exceeds the currently remaining balance.',
      invalidBackupFile: 'The selected file is not a valid Hisaab backup.',
    },
    paymentMethods: {
      upi: 'UPI',
      cash: 'Cash',
      card: 'Card',
      bank_transfer: 'Bank Transfer',
      other: 'Other',
    },
    people: {
      title: 'People Ledger',
      subtitle: 'Track money given, borrowed & repayments',
      toReceive: 'Total to Receive',
      toPay: 'Total to Pay',
      searchPlaceholder: 'Search person by name...',
      filterAll: 'All',
      filterReceive: 'To Receive',
      filterPay: 'To Pay',
      filterSettled: 'Settled',
      emptyTitle: 'No people records yet',
      emptyBody: 'Record an Udhaar entry with + to track money given or borrowed.',
      noMatch: 'No matching people found.',
      willGiveYou: 'To receive',
      youOwe: 'To pay',
      settled: 'Settled',
      givenLabel: 'Given',
      receivedBackLabel: 'Received back',
      borrowedLabel: 'Borrowed',
      repaidLabel: 'Repaid',
      remainingToReceive: 'Remaining to receive',
      remainingToPay: 'Remaining to pay',
      recordRepayment: 'Record Repayment',
      settleBalance: 'Settle Balance',
      historyTitle: 'Ledger History',
      noHistory: 'No transactions for this person yet.',
      repaymentModalTitle: 'Record Repayment',
      repaymentType: 'Repayment Type',
      receivedBackOption: 'Received back from them',
      repaidOption: 'You paid them back',
      repaymentAmount: 'Repayment Amount (₹)',
      repaymentDate: 'Date',
      saveRepayment: 'Save Repayment',
      settleConfirmTitle: 'Settle remaining balance?',
      settleConfirmBody: 'This will record a repayment entry for the remaining balance with',
      settleConfirmAction: 'Confirm Settlement',
      youGave: 'You gave',
      youBorrowed: 'You borrowed',
      theyReturned: 'Received back',
      youRepaid: 'You repaid',
      editEntry: 'Edit',
      deleteEntry: 'Delete',
    },
    history: {
      title: 'Transaction History',
      searchPlaceholder: 'Search description, source, person, notes...',
      allTypes: 'All Types',
      allCategories: 'All Categories',
      allMonths: 'All Months',
      selectedMonthOnly: 'Selected Month',
      emptyTitle: 'No transactions found',
      emptyBody: 'Try adjusting your filters or add a new transaction.',
      resultsCount: 'transactions',
    },
    reports: {
      title: 'Monthly Summary',
      subtitle: 'Income, spending & budget overview',
      netSavings: 'Net Monthly Balance',
      savingsRate: 'Savings Rate',
      topCategories: 'Spending by Category',
      paymentBreakdown: 'By Payment Method',
      budgetHealth: 'Budget Status',
      onTrack: 'Comfortable pace',
      nearingLimit: 'Approaching budget limit',
      overBudget: 'Over monthly budget',
      noDataForMonth: 'No expenses or income recorded for this month yet.',
      transactionsLabel: 'items',
      udhaarNote: 'Note: Udhaar & repayments are tracked separately in People and are never counted as income or expense.',
    },
    settings: {
      title: 'Settings',
      language: 'Language',
      languageDesc: 'Switch between English and Hindi across the entire app',
      english: 'English',
      hindi: 'हिन्दी (Hindi)',
      appearance: 'Appearance',
      appearanceDesc: 'Choose Light or Dark mode',
      light: 'Light',
      dark: 'Dark',
      theme: 'Theme Customization',
      themeDesc: 'Select your preferred editorial palette',
      themes: {
        'soft-editorial': {
          name: 'Soft Editorial',
          desc: 'Warm Ivory, Deep Navy & Muted Sage',
        },
        'sage-linen': {
          name: 'Sage Linen',
          desc: 'Botanical greens on soft paper tones',
        },
        'terracotta-warmth': {
          name: 'Warm Clay',
          desc: 'Earthy terracotta with warm slate',
        },
      },
      monthlyBudget: 'Monthly Budget',
      monthlyBudgetDesc: 'Set a monthly expense target in ₹',
      budgetAmount: 'Budget Limit (₹)',
      saveBudget: 'Save Budget',
      budgetSaved: 'Monthly budget updated.',
      categories: 'Manage Categories',
      categoriesDesc: 'Add, rename, or remove expense categories',
      addCategory: 'Add Category',
      categoryNameEn: 'English Name',
      categoryNameHi: 'Hindi Name',
      categoryColor: 'Accent Tone',
      categoryIcon: 'Icon',
      cannotDeleteLastCategory: 'At least one category must remain.',
      categoryInUseNotice: 'Existing expenses in this category will move to General.',
      backupRestore: 'Backup & Restore',
      backupRestoreDesc: 'Save a full local copy or restore from a previous backup',
      downloadBackup: 'Download Backup (JSON)',
      restoreBackup: 'Restore from Backup',
      restoreConfirmTitle: 'Restore backup?',
      restoreConfirmBody: 'This will replace your current transactions, categories, and settings with the backup file.',
      restoreSuccess: 'Backup restored successfully.',
      exportData: 'Export Data',
      exportDataDesc: 'Download your records for spreadsheets or archiving',
      exportCsv: 'Export CSV',
      exportJson: 'Export JSON',
      about: 'About Hisaab',
      aboutDesc: 'App details & privacy',
      aboutBody: 'Hisaab is a calm, local-first personal finance and udhaar tracker built for ₹ INR. All your records stay right on your device with no account required.',
      localFirstBadge: '100% Local-First Storage',
      versionLabel: 'Version 1.0.0',
      clearAllData: 'Reset All Data',
      clearConfirmTitle: 'Erase all Hisaab data?',
      clearConfirmBody: 'Every transaction, person record, and custom category on this device will be permanently removed.',
      clearConfirmAction: 'Erase Everything',
      dataCleared: 'All data has been reset.',
    },
    common: {
      close: 'Close',
      back: 'Back',
      edit: 'Edit',
      delete: 'Delete',
      confirm: 'Confirm',
      cancel: 'Cancel',
      today: 'Today',
      saved: 'Saved',
      deleted: 'Deleted',
    },
  },
  hi: {
    appName: 'हिसाब',
    tagline: 'सरल और शांत व्यक्तिगत वित्त व उधार खाता',
    nav: {
      home: 'होम',
      add: 'जोड़ें',
      people: 'लोग',
    },
    greetings: {
      morning: 'सुप्रभात',
      afternoon: 'नमस्कार',
      evening: 'शुभ संध्या',
    },
    home: {
      availableBalance: 'उपलब्ध शेष',
      monthlyBalanceFormula: 'मासिक आय में से खर्च घटाकर',
      income: 'आय',
      expenses: 'खर्च',
      toReceive: 'लेना है',
      toPay: 'देना है',
      monthlyBudget: 'मासिक बजट',
      setBudgetPrompt: 'खर्च पर नज़र रखने के लिए मासिक बजट तय करें',
      budgetOf: 'में से',
      remaining: 'शेष बचा है',
      overBy: 'बजट से अधिक:',
      noBudgetSet: 'कोई मासिक बजट तय नहीं है',
      setBudget: 'बजट तय करें',
      editBudget: 'बजट बदलें',
      spendingOverview: 'खर्च का सारांश',
      viewReport: 'रिपोर्ट',
      noSpendingYet: 'इस महीने अभी तक कोई खर्च दर्ज नहीं है।',
      recentTransactions: 'हाल के लेन-देन',
      viewAll: 'सभी देखें',
      noTransactionsMonth: 'इस महीने कोई लेन-देन दर्ज नहीं है।',
      addFirstTransaction: 'खर्च, आय या उधार जोड़ने के लिए नीचे + दबाएँ।',
      previousMonth: 'पिछला महीना',
      nextMonth: 'अगला महीना',
      currentMonth: 'वर्तमान महीना',
      transactionsCount: 'लेन-देन',
    },
    transactionTypes: {
      expense: 'खर्च',
      income: 'आय',
      udhaar: 'उधार',
      repayment: 'वापसी',
    },
    add: {
      chooseTitle: 'हिसाब में जोड़ें',
      chooseSubtitle: 'चुनें कि आप क्या दर्ज करना चाहते हैं',
      expenseDesc: 'रोज़मर्रा के खर्च जैसे खाना, यात्रा या बिल',
      incomeDesc: 'वेतन, फ्रीलांस काम, रिफंड या अन्य आमदनी',
      udhaarDesc: 'किसी को दिए या किसी से लिए गए पैसे',
      addExpense: 'खर्च जोड़ें',
      editExpense: 'खर्च संपादित करें',
      addIncome: 'आय जोड़ें',
      editIncome: 'आय संपादित करें',
      addUdhaar: 'उधार जोड़ें',
      editUdhaar: 'उधार संपादित करें',
      amount: 'राशि (₹)',
      amountPlaceholder: '0',
      description: 'विवरण',
      descriptionPlaceholder: 'जैसे: सब्ज़ी, मेट्रो कार्ड, चाय',
      category: 'श्रेणी',
      dateTime: 'तारीख और समय',
      date: 'तारीख',
      paymentMethod: 'भुगतान का तरीका',
      notes: 'नोट्स',
      notesOptional: 'नोट्स (वैकल्पिक)',
      notesPlaceholder: 'कोई अतिरिक्त जानकारी...',
      source: 'स्रोत',
      sourcePlaceholder: 'जैसे: मासिक वेतन, प्रोजेक्ट',
      personName: 'व्यक्ति का नाम',
      personNamePlaceholder: 'जैसे: राहुल, प्रिया',
      existingPeople: 'खाते में जुड़े लोग',
      directionLabel: 'लेन-देन का प्रकार',
      givenOption: 'पैसे दिए',
      givenHint: 'आपने उधार दिए (बाद में लेने हैं)',
      borrowedOption: 'पैसे लिए',
      borrowedHint: 'आपने उधार लिए (बाद में लौटाने हैं)',
      save: 'सहेजें',
      update: 'बदलाव सहेजें',
      cancel: 'रद्द करें',
      delete: 'हटाएँ',
      confirmDeleteTitle: 'क्या यह प्रविष्टि हटाएँ?',
      confirmDeleteBody: 'इसे हटाने पर आपका मासिक शेष और खाता फिर से अपडेट हो जाएगा।',
      confirmDeleteAction: 'प्रविष्टि हटाएँ',
    },
    validation: {
      amountRequired: 'कृपया राशि दर्ज करें।',
      amountPositive: 'राशि शून्य से अधिक होनी चाहिए।',
      descriptionRequired: 'कृपया संक्षिप्त विवरण लिखें।',
      sourceRequired: 'कृपया आय का स्रोत लिखें।',
      personRequired: 'कृपया व्यक्ति का नाम दर्ज करें।',
      dateRequired: 'कृपया सही तारीख चुनें।',
      categoryRequired: 'कृपया एक श्रेणी चुनें।',
      repaymentExceedsHint: 'ध्यान दें: यह राशि शेष बकाया से अधिक है।',
      invalidBackupFile: 'चुनी गई फ़ाइल मान्य हिसाब बैकअप नहीं है।',
    },
    paymentMethods: {
      upi: 'UPI',
      cash: 'नकद',
      card: 'कार्ड',
      bank_transfer: 'बैंक ट्रांसफर',
      other: 'अन्य',
    },
    people: {
      title: 'लोगों का खाता',
      subtitle: 'दिए, लिए और वापस किए गए पैसों का हिसाब',
      toReceive: 'कुल लेना है',
      toPay: 'कुल देना है',
      searchPlaceholder: 'नाम से व्यक्ति खोजें...',
      filterAll: 'सभी',
      filterReceive: 'लेना है',
      filterPay: 'देना है',
      filterSettled: 'निपटारा हो गया',
      emptyTitle: 'अभी किसी व्यक्ति का रिकॉर्ड नहीं है',
      emptyBody: 'दिए या लिए गए पैसों का हिसाब रखने के लिए + से उधार जोड़ें।',
      noMatch: 'कोई मिलता-जुलता व्यक्ति नहीं मिला।',
      willGiveYou: 'लेना है',
      youOwe: 'देना है',
      settled: 'हिसाब बराबर',
      givenLabel: 'दिए',
      receivedBackLabel: 'वापस मिले',
      borrowedLabel: 'लिए',
      repaidLabel: 'चुकाए',
      remainingToReceive: 'लेना शेष',
      remainingToPay: 'देना शेष',
      recordRepayment: 'वापसी दर्ज करें',
      settleBalance: 'हिसाब बराबर करें',
      historyTitle: 'लेन-देन इतिहास',
      noHistory: 'इस व्यक्ति के साथ अभी कोई लेन-देन नहीं है।',
      repaymentModalTitle: 'वापसी दर्ज करें',
      repaymentType: 'वापसी का प्रकार',
      receivedBackOption: 'उनसे पैसे वापस मिले',
      repaidOption: 'आपने पैसे वापस किए',
      repaymentAmount: 'वापसी राशि (₹)',
      repaymentDate: 'तारीख',
      saveRepayment: 'वापसी सहेजें',
      settleConfirmTitle: 'क्या शेष हिसाब बराबर करें?',
      settleConfirmBody: 'इससे शेष बकाया राशि की वापसी प्रविष्टि दर्ज हो जाएगी:',
      settleConfirmAction: 'निपटारा पक्का करें',
      youGave: 'आपने दिए',
      youBorrowed: 'आपने लिए',
      theyReturned: 'वापस मिले',
      youRepaid: 'आपने लौटाए',
      editEntry: 'संपादित करें',
      deleteEntry: 'हटाएँ',
    },
    history: {
      title: 'लेन-देन इतिहास',
      searchPlaceholder: 'विवरण, स्रोत, व्यक्ति या नोट्स खोजें...',
      allTypes: 'सभी प्रकार',
      allCategories: 'सभी श्रेणियाँ',
      allMonths: 'सभी महीने',
      selectedMonthOnly: 'चुना गया महीना',
      emptyTitle: 'कोई लेन-देन नहीं मिला',
      emptyBody: 'फ़िल्टर बदलकर देखें या नया लेन-देन जोड़ें।',
      resultsCount: 'लेन-देन',
    },
    reports: {
      title: 'मासिक रिपोर्ट',
      subtitle: 'आय, खर्च और बजट का विवरण',
      netSavings: 'शुद्ध मासिक शेष',
      savingsRate: 'बचत दर',
      topCategories: 'श्रेणी के अनुसार खर्च',
      paymentBreakdown: 'भुगतान के तरीके के अनुसार',
      budgetHealth: 'बजट की स्थिति',
      onTrack: 'संतुलित गति में',
      nearingLimit: 'बजट सीमा के करीब',
      overBudget: 'मासिक बजट से अधिक',
      noDataForMonth: 'इस महीने अभी कोई आय या खर्च दर्ज नहीं है।',
      transactionsLabel: 'प्रविष्टियाँ',
      udhaarNote: 'नोट: उधार और उनकी वापसी लोगों के खाते में अलग से रखी जाती है और इन्हें आय या खर्च में नहीं जोड़ा जाता।',
    },
    settings: {
      title: 'सेटिंग्स',
      language: 'भाषा',
      languageDesc: 'पूरे ऐप की भाषा अंग्रेज़ी या हिन्दी में बदलें',
      english: 'English',
      hindi: 'हिन्दी (Hindi)',
      appearance: 'रूप (Appearance)',
      appearanceDesc: 'लाइट या डार्क मोड चुनें',
      light: 'लाइट',
      dark: 'डार्क',
      theme: 'थीम कस्टमाइज़ेशन',
      themeDesc: 'अपनी पसंदीदा रंग शैली चुनें',
      themes: {
        'soft-editorial': {
          name: 'सॉफ्ट एडिटोरियल',
          desc: 'वॉर्म आइवरी, डीप नेवी और म्यूटेड सेज',
        },
        'sage-linen': {
          name: 'सेज लिनन',
          desc: 'मुलायम कागज़ी टोन पर प्राकृतिक हरा रंग',
        },
        'terracotta-warmth': {
          name: 'वॉर्म क्ले',
          desc: 'गर्म टेराकोटा और शांत स्लेट रंग',
        },
      },
      monthlyBudget: 'मासिक बजट',
      monthlyBudgetDesc: '₹ में मासिक खर्च की सीमा तय करें',
      budgetAmount: 'बजट सीमा (₹)',
      saveBudget: 'बजट सहेजें',
      budgetSaved: 'मासिक बजट अपडेट हो गया।',
      categories: 'श्रेणियाँ प्रबंधित करें',
      categoriesDesc: 'खर्च की श्रेणियाँ जोड़ें, बदलें या हटाएँ',
      addCategory: 'श्रेणी जोड़ें',
      categoryNameEn: 'अंग्रेज़ी नाम',
      categoryNameHi: 'हिन्दी नाम',
      categoryColor: 'रंग चुनें',
      categoryIcon: 'आइकन',
      cannotDeleteLastCategory: 'कम से कम एक श्रेणी होनी ज़रूरी है।',
      categoryInUseNotice: 'इस श्रेणी के पुराने खर्च सामान्य श्रेणी में चले जाएँगे।',
      backupRestore: 'बैकअप और रीस्टोर',
      backupRestoreDesc: 'अपना पूरा डेटा सहेजें या पुराने बैकअप से वापस लाएँ',
      downloadBackup: 'बैकअप डाउनलोड करें (JSON)',
      restoreBackup: 'बैकअप से रीस्टोर करें',
      restoreConfirmTitle: 'क्या बैकअप रीस्टोर करें?',
      restoreConfirmBody: 'इससे आपके वर्तमान लेन-देन, श्रेणियाँ और सेटिंग्स बैकअप फ़ाइल से बदल जाएँगी।',
      restoreSuccess: 'बैकअप सफलतापूर्वक रीस्टोर हो गया।',
      exportData: 'डेटा एक्सपोर्ट करें',
      exportDataDesc: 'स्प्रेडशीट या रिकॉर्ड के लिए फ़ाइल डाउनलोड करें',
      exportCsv: 'CSV एक्सपोर्ट करें',
      exportJson: 'JSON एक्सपोर्ट करें',
      about: 'हिसाब के बारे में',
      aboutDesc: 'ऐप जानकारी और गोपनीयता',
      aboutBody: 'हिसाब ₹ INR के लिए बनाया गया एक शांत, लोकल-फर्स्ट पर्सनल फाइनेंस और उधार ऐप है। आपका सारा डेटा बिना किसी अकाउंट के आपके डिवाइस पर ही सुरक्षित रहता है।',
      localFirstBadge: '100% लोकल-फर्स्ट स्टोरेज',
      versionLabel: 'संस्करण 1.0.0',
      clearAllData: 'सारा डेटा रीसेट करें',
      clearConfirmTitle: 'क्या सारा हिसाब डेटा मिटाएँ?',
      clearConfirmBody: 'इस डिवाइस से सभी लेन-देन, लोगों के खाते और कस्टम श्रेणियाँ स्थायी रूप से हट जाएँगी।',
      clearConfirmAction: 'सब कुछ मिटाएँ',
      dataCleared: 'सारा डेटा रीसेट हो गया।',
    },
    common: {
      close: 'बंद करें',
      back: 'पीछे',
      edit: 'संपादित करें',
      delete: 'हटाएँ',
      confirm: 'पक्का करें',
      cancel: 'रद्द करें',
      today: 'आज',
      saved: 'सहेजा गया',
      deleted: 'हटाया गया',
    },
  },
};
