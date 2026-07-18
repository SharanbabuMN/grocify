export class PrintAdapter {
  static triggerPrint() {
    window.print();
  }
}

export class StatementGenerator {
  static print(customer, summary, ledger) {
    // Orchestrate format/render adaptations
    PrintAdapter.triggerPrint();
  }
}

export class StatementService {
  static generateStatement(customer, summary, ledger) {
    StatementGenerator.print(customer, summary, ledger);
  }
}
