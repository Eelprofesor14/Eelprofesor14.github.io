'use strict';

const STORAGE_KEY = 'vaultdoc_pro_state_v1';

const I18N = {
  es: {
    appSubtitle: '100% Offline · Sin suscripción · Datos locales',
    dyslexicBtn: 'Lectura fácil',
    tabBills: 'Facturas e Impuestos',
    tabWarranties: 'Garantías',
    tabReceipts: 'Bóveda de Recibos',
    tabSummary: 'Resumen y Respaldo',
    kpiMonthlyBills: 'Compromiso mensual est.',
    kpiUrgentBills: 'Vencidas / Urgentes (≤5d)',
    kpiActiveWarranties: 'Garantías vigentes',
    kpiSavedReceipts: 'Recibos en bóveda',
    addBillTitle: 'Agregar factura o impuesto',
    labelName: 'Nombre / Concepto',
    labelCategory: 'Categoría',
    labelAmount: 'Monto',
    labelDueDate: 'Vencimiento',
    labelRecurrence: 'Recurrencia',
    catUtilities: 'Servicios',
    catTaxes: 'Impuestos',
    catHousing: 'Vivienda',
    catInsurance: 'Seguros',
    catPurchase: 'Compras / Garantías',
    catOther: 'Otros',
    recMonthly: 'Mensual',
    recBimonthly: 'Bimestral',
    recAnnual: 'Anual',
    recOnce: 'Única vez',
    btnAddBill: 'Guardar vencimiento',
    billRadarTitle: 'Radar de vencimientos',
    searchBillsPlaceholder: 'Buscar factura o impuesto...',
    filterAll: 'Todas las categorías',
    addWarrantyTitle: 'Registrar garantía de producto',
    labelProduct: 'Producto',
    labelStore: 'Comercio / Tienda',
    labelPurchaseDate: 'Fecha de compra',
    labelWarrantyMonths: 'Meses de garantía',
    labelSerial: 'N° Serie / Factura',
    btnAddWarranty: 'Guardar garantía',
    warrantiesListTitle: 'Garantías registradas',
    searchWarrantyPlaceholder: 'Buscar por producto, tienda o serie...',
    addReceiptTitle: 'Guardar recibo local',
    labelReceiptTitle: 'Descripción / Comercio',
    labelDate: 'Fecha',
    labelNote: 'Referencia / Nota',
    labelPhoto: 'Foto local (opcional, comprimida)',
    btnAddReceipt: 'Guardar en bóveda',
    receiptsVaultTitle: 'Bóveda de recibos locales',
    searchReceiptPlaceholder: 'Buscar recibo o comprobante...',
    summaryChartTitle: 'Compromiso mensual por categoría',
    backupTitle: 'Respaldo y portabilidad (100% local)',
    backupDesc: 'Tus datos nunca salen de tu dispositivo. Exportá tu bóveda en JSON o CSV cuando quieras.',
    btnExportJson: 'Exportar JSON',
    btnExportCsv: 'Exportar CSV',
    btnImportJson: 'Importar JSON',
    btnResetDemo: 'Restaurar datos demo',
    btnClose: 'Cerrar',
    btnPaid: 'Pagada',
    btnDelete: 'Eliminar',
    badgeOverdue: 'VENCIDA',
    badgeUrgent: 'URGENTE',
    badgeSoon: 'PRONTO',
    badgeOk: 'OK',
    badgeExpired: 'EXPIRADA',
    daysLeft: 'd restantes',
    daysAgo: 'd vencida',
    dueLabel: 'Vence',
    expiresLabel: 'Garantía hasta',
    emptyBills: 'No hay facturas ni impuestos registrados.',
    emptyWarranties: 'No hay garantías registradas.',
    emptyReceipts: 'No hay recibos en la bóveda.',
    emptyChart: 'Agregá facturas para ver el compromiso mensual por categoría.',
    toastBillAdded: 'Vencimiento guardado',
    toastBillPaid: 'Pago registrado en Bóveda y próxima fecha actualizada',
    toastBillPaidOnce: 'Pago único registrado en Bóveda y cerrado',
    toastWarrantyAdded: 'Garantía guardada',
    toastReceiptAdded: 'Recibo guardado en bóveda local',
    toastDeleted: 'Registro eliminado',
    toastExported: 'Respaldo exportado',
    toastImported: 'Respaldo importado correctamente',
    toastImportError: 'Archivo JSON inválido',
    toastDemoReset: 'Datos de ejemplo restaurados'
  },
  en: {
    appSubtitle: '100% Offline · Zero Subscription · Local Data',
    dyslexicBtn: 'Easy Read',
    tabBills: 'Bills & Taxes',
    tabWarranties: 'Warranties',
    tabReceipts: 'Receipt Vault',
    tabSummary: 'Summary & Backup',
    kpiMonthlyBills: 'Est. Monthly Commitment',
    kpiUrgentBills: 'Overdue / Urgent (≤5d)',
    kpiActiveWarranties: 'Active Warranties',
    kpiSavedReceipts: 'Receipts in Vault',
    addBillTitle: 'Add bill or tax',
    labelName: 'Name / Description',
    labelCategory: 'Category',
    labelAmount: 'Amount',
    labelDueDate: 'Due Date',
    labelRecurrence: 'Recurrence',
    catUtilities: 'Utilities',
    catTaxes: 'Taxes',
    catHousing: 'Housing',
    catInsurance: 'Insurance',
    catPurchase: 'Purchases / Warranties',
    catOther: 'Other',
    recMonthly: 'Monthly',
    recBimonthly: 'Bimonthly',
    recAnnual: 'Annual',
    recOnce: 'One-time',
    btnAddBill: 'Save due date',
    billRadarTitle: 'Due Date Radar',
    searchBillsPlaceholder: 'Search bills or taxes...',
    filterAll: 'All categories',
    addWarrantyTitle: 'Register product warranty',
    labelProduct: 'Product',
    labelStore: 'Store / Merchant',
    labelPurchaseDate: 'Purchase Date',
    labelWarrantyMonths: 'Warranty Months',
    labelSerial: 'Serial / Invoice #',
    btnAddWarranty: 'Save warranty',
    warrantiesListTitle: 'Registered Warranties',
    searchWarrantyPlaceholder: 'Search by product, store or serial...',
    addReceiptTitle: 'Save local receipt',
    labelReceiptTitle: 'Description / Merchant',
    labelDate: 'Date',
    labelNote: 'Reference / Note',
    labelPhoto: 'Local photo (optional, compressed)',
    btnAddReceipt: 'Save to vault',
    receiptsVaultTitle: 'Local Receipt Vault',
    searchReceiptPlaceholder: 'Search receipts...',
    summaryChartTitle: 'Monthly commitment by category',
    backupTitle: 'Backup & Portability (100% Local)',
    backupDesc: 'Your data never leaves your device. Export your vault to JSON or CSV anytime.',
    btnExportJson: 'Export JSON',
    btnExportCsv: 'Export CSV',
    btnImportJson: 'Import JSON',
    btnResetDemo: 'Restore demo data',
    btnClose: 'Close',
    btnPaid: 'Paid',
    btnDelete: 'Delete',
    badgeOverdue: 'OVERDUE',
    badgeUrgent: 'URGENT',
    badgeSoon: 'SOON',
    badgeOk: 'OK',
    badgeExpired: 'EXPIRED',
    daysLeft: 'd left',
    daysAgo: 'd overdue',
    dueLabel: 'Due',
    expiresLabel: 'Warranty until',
    emptyBills: 'No bills or taxes recorded.',
    emptyWarranties: 'No warranties recorded.',
    emptyReceipts: 'No receipts in vault.',
    emptyChart: 'Add bills to view monthly commitment by category.',
    toastBillAdded: 'Bill saved',
    toastBillPaid: 'Payment logged to Vault and next due date advanced',
    toastBillPaidOnce: 'One-time payment logged to Vault and closed',
    toastWarrantyAdded: 'Warranty saved',
    toastReceiptAdded: 'Receipt saved locally',
    toastDeleted: 'Entry deleted',
    toastExported: 'Backup exported',
    toastImported: 'Backup imported successfully',
    toastImportError: 'Invalid JSON file',
    toastDemoReset: 'Demo data restored'
  },
  pt: {
    appSubtitle: '100% Offline · Sem assinatura · Dados locais',
    dyslexicBtn: 'Leitura fácil',
    tabBills: 'Contas e Impostos',
    tabWarranties: 'Garantias',
    tabReceipts: 'Cofre de Recibos',
    tabSummary: 'Resumo e Backup',
    kpiMonthlyBills: 'Compromisso mensal est.',
    kpiUrgentBills: 'Vencidas / Urgentes (≤5d)',
    kpiActiveWarranties: 'Garantias ativas',
    kpiSavedReceipts: 'Recibos no cofre',
    addBillTitle: 'Adicionar conta ou imposto',
    labelName: 'Nome / Descrição',
    labelCategory: 'Categoria',
    labelAmount: 'Valor',
    labelDueDate: 'Vencimento',
    labelRecurrence: 'Recorrência',
    catUtilities: 'Serviços',
    catTaxes: 'Impostos',
    catHousing: 'Moradia',
    catInsurance: 'Seguros',
    catPurchase: 'Compras / Garantias',
    catOther: 'Outros',
    recMonthly: 'Mensal',
    recBimonthly: 'Bimestral',
    recAnnual: 'Anual',
    recOnce: 'Única vez',
    btnAddBill: 'Salvar vencimento',
    billRadarTitle: 'Radar de vencimentos',
    searchBillsPlaceholder: 'Buscar conta ou imposto...',
    filterAll: 'Todas as categorias',
    addWarrantyTitle: 'Registrar garantia',
    labelProduct: 'Produto',
    labelStore: 'Loja',
    labelPurchaseDate: 'Data da compra',
    labelWarrantyMonths: 'Meses de garantia',
    labelSerial: 'N° Série / Nota',
    btnAddWarranty: 'Salvar garantia',
    warrantiesListTitle: 'Garantias registradas',
    searchWarrantyPlaceholder: 'Buscar por produto, loja ou série...',
    addReceiptTitle: 'Salvar recibo local',
    labelReceiptTitle: 'Descrição / Loja',
    labelDate: 'Data',
    labelNote: 'Referência / Nota',
    labelPhoto: 'Foto local (opcional, comprimida)',
    btnAddReceipt: 'Salvar no cofre',
    receiptsVaultTitle: 'Cofre de recibos locais',
    searchReceiptPlaceholder: 'Buscar recibo...',
    summaryChartTitle: 'Compromisso mensal por categoria',
    backupTitle: 'Backup e portabilidade (100% local)',
    backupDesc: 'Seus dados nunca saem do dispositivo. Exporte em JSON ou CSV quando quiser.',
    btnExportJson: 'Exportar JSON',
    btnExportCsv: 'Exportar CSV',
    btnImportJson: 'Importar JSON',
    btnResetDemo: 'Restaurar dados demo',
    btnClose: 'Fechar',
    btnPaid: 'Paga',
    btnDelete: 'Excluir',
    badgeOverdue: 'VENCIDA',
    badgeUrgent: 'URGENTE',
    badgeSoon: 'BREVE',
    badgeOk: 'OK',
    badgeExpired: 'EXPIRADA',
    daysLeft: 'd restantes',
    daysAgo: 'd vencida',
    dueLabel: 'Vence',
    expiresLabel: 'Garantia até',
    emptyBills: 'Nenhuma conta registrada.',
    emptyWarranties: 'Nenhuma garantia registrada.',
    emptyReceipts: 'Nenhum recibo no cofre.',
    emptyChart: 'Adicione contas para ver o resumo por categoria.',
    toastBillAdded: 'Vencimento salvo',
    toastBillPaid: 'Pagamento registrado no Cofre e próxima data atualizada',
    toastBillPaidOnce: 'Pagamento único registrado e concluído',
    toastWarrantyAdded: 'Garantia salva',
    toastReceiptAdded: 'Recibo salvo localmente',
    toastDeleted: 'Registro excluído',
    toastExported: 'Backup exportado',
    toastImported: 'Backup importado com sucesso',
    toastImportError: 'Arquivo JSON inválido',
    toastDemoReset: 'Dados de exemplo restaurados'
  },
  fr: {
    appSubtitle: '100% Hors-ligne · Sans abonnement · Données locales',
    dyslexicBtn: 'Lecture facile',
    tabBills: 'Factures et Impôts',
    tabWarranties: 'Garanties',
    tabReceipts: 'Coffre à Reçus',
    tabSummary: 'Résumé et Sauvegarde',
    kpiMonthlyBills: 'Engagement mensuel est.',
    kpiUrgentBills: 'En retard / Urgentes (≤5j)',
    kpiActiveWarranties: 'Garanties actives',
    kpiSavedReceipts: 'Reçus enregistrés',
    addBillTitle: 'Ajouter une facture ou taxe',
    labelName: 'Nom / Libellé',
    labelCategory: 'Catégorie',
    labelAmount: 'Montant',
    labelDueDate: 'Échéance',
    labelRecurrence: 'Fréquence',
    catUtilities: 'Services',
    catTaxes: 'Impôts',
    catHousing: 'Logement',
    catInsurance: 'Assurances',
    catPurchase: 'Achats / Garanties',
    catOther: 'Autres',
    recMonthly: 'Mensuel',
    recBimonthly: 'Bimestriel',
    recAnnual: 'Annuel',
    recOnce: 'Unique',
    btnAddBill: 'Enregistrer',
    billRadarTitle: 'Radar des échéances',
    searchBillsPlaceholder: 'Rechercher une facture...',
    filterAll: 'Toutes les catégories',
    addWarrantyTitle: 'Enregistrer une garantie',
    labelProduct: 'Produit',
    labelStore: 'Magasin',
    labelPurchaseDate: "Date d'achat",
    labelWarrantyMonths: 'Mois de garantie',
    labelSerial: 'N° Série / Facture',
    btnAddWarranty: 'Enregistrer la garantie',
    warrantiesListTitle: 'Garanties enregistrées',
    searchWarrantyPlaceholder: 'Rechercher produit, magasin ou série...',
    addReceiptTitle: 'Enregistrer un reçu local',
    labelReceiptTitle: 'Description / Commerçant',
    labelDate: 'Date',
    labelNote: 'Référence / Note',
    labelPhoto: 'Photo locale (optionnelle, compressée)',
    btnAddReceipt: 'Enregistrer dans le coffre',
    receiptsVaultTitle: 'Coffre à reçus local',
    searchReceiptPlaceholder: 'Rechercher un reçu...',
    summaryChartTitle: 'Engagement mensuel par catégorie',
    backupTitle: 'Sauvegarde et portabilité (100% local)',
    backupDesc: 'Vos données restent sur votre appareil. Exportez en JSON ou CSV à tout moment.',
    btnExportJson: 'Exporter JSON',
    btnExportCsv: 'Exporter CSV',
    btnImportJson: 'Importer JSON',
    btnResetDemo: 'Restaurer démo',
    btnClose: 'Fermer',
    btnPaid: 'Payée',
    btnDelete: 'Supprimer',
    badgeOverdue: 'EN RETARD',
    badgeUrgent: 'URGENT',
    badgeSoon: 'BIENTÔT',
    badgeOk: 'OK',
    badgeExpired: 'EXPIRÉE',
    daysLeft: 'j restants',
    daysAgo: 'j de retard',
    dueLabel: 'Échéance',
    expiresLabel: "Garantie jusqu'au",
    emptyBills: 'Aucune facture enregistrée.',
    emptyWarranties: 'Aucune garantie enregistrée.',
    emptyReceipts: 'Aucun reçu dans le coffre.',
    emptyChart: 'Ajoutez des factures pour afficher le graphique.',
    toastBillAdded: 'Échéance enregistrée',
    toastBillPaid: 'Paiement archivé et prochaine échéance mise à jour',
    toastBillPaidOnce: 'Paiement unique archivé',
    toastWarrantyAdded: 'Garantie enregistrée',
    toastReceiptAdded: 'Reçu enregistré localement',
    toastDeleted: 'Entrée supprimée',
    toastExported: 'Sauvegarde exportée',
    toastImported: 'Sauvegarde importée',
    toastImportError: 'Fichier JSON invalide',
    toastDemoReset: 'Données démo restaurées'
  },
  de: {
    appSubtitle: '100% Offline · Ohne Abo · Lokale Daten',
    dyslexicBtn: 'Leicht lesen',
    tabBills: 'Rechnungen & Steuern',
    tabWarranties: 'Garantien',
    tabReceipts: 'Beleg-Tresor',
    tabSummary: 'Übersicht & Backup',
    kpiMonthlyBills: 'Gesch. Monatsbelastung',
    kpiUrgentBills: 'Überfällig / Dringend (≤5T)',
    kpiActiveWarranties: 'Aktive Garantien',
    kpiSavedReceipts: 'Gespeicherte Belege',
    addBillTitle: 'Rechnung oder Steuer hinzufügen',
    labelName: 'Bezeichnung',
    labelCategory: 'Kategorie',
    labelAmount: 'Betrag',
    labelDueDate: 'Fälligkeitsdatum',
    labelRecurrence: 'Intervall',
    catUtilities: 'Nebenkosten',
    catTaxes: 'Steuern',
    catHousing: 'Wohnen',
    catInsurance: 'Versicherungen',
    catPurchase: 'Käufe / Garantien',
    catOther: 'Sonstiges',
    recMonthly: 'Monatlich',
    recBimonthly: 'Zweimonatlich',
    recAnnual: 'Jährlich',
    recOnce: 'Einmalig',
    btnAddBill: 'Fälligkeit speichern',
    billRadarTitle: 'Fälligkeits-Radar',
    searchBillsPlaceholder: 'Rechnung oder Steuer suchen...',
    filterAll: 'Alle Kategorien',
    addWarrantyTitle: 'Produktgarantie erfassen',
    labelProduct: 'Produkt',
    labelStore: 'Händler',
    labelPurchaseDate: 'Kaufdatum',
    labelWarrantyMonths: 'Garantiemonate',
    labelSerial: 'Serien- / Rechnungsnr.',
    btnAddWarranty: 'Garantie speichern',
    warrantiesListTitle: 'Erfasste Garantien',
    searchWarrantyPlaceholder: 'Nach Produkt, Händler oder Nummer suchen...',
    addReceiptTitle: 'Lokalen Beleg speichern',
    labelReceiptTitle: 'Beschreibung / Händler',
    labelDate: 'Datum',
    labelNote: 'Referenz / Notiz',
    labelPhoto: 'Lokales Foto (optional, komprimiert)',
    btnAddReceipt: 'Im Tresor speichern',
    receiptsVaultTitle: 'Lokaler Beleg-Tresor',
    searchReceiptPlaceholder: 'Beleg suchen...',
    summaryChartTitle: 'Monatsbelastung nach Kategorie',
    backupTitle: 'Backup & Portabilität (100% lokal)',
    backupDesc: 'Ihre Daten verlassen Ihr Gerät nie. Export jederzeit als JSON oder CSV.',
    btnExportJson: 'JSON exportieren',
    btnExportCsv: 'CSV exportieren',
    btnImportJson: 'JSON importieren',
    btnResetDemo: 'Demo wiederherstellen',
    btnClose: 'Schließen',
    btnPaid: 'Bezahlt',
    btnDelete: 'Löschen',
    badgeOverdue: 'ÜBERFÄLLIG',
    badgeUrgent: 'DRINGEND',
    badgeSoon: 'BALD',
    badgeOk: 'OK',
    badgeExpired: 'ABGELAUFEN',
    daysLeft: 'T übrig',
    daysAgo: 'T überfällig',
    dueLabel: 'Fällig',
    expiresLabel: 'Garantie bis',
    emptyBills: 'Keine Rechnungen erfasst.',
    emptyWarranties: 'Keine Garantien erfasst.',
    emptyReceipts: 'Keine Belege im Tresor.',
    emptyChart: 'Fügen Sie Rechnungen hinzu, um die Auswertung zu sehen.',
    toastBillAdded: 'Fälligkeit gespeichert',
    toastBillPaid: 'Zahlung im Tresor protokolliert und nächstes Datum gesetzt',
    toastBillPaidOnce: 'Einmalzahlung im Tresor protokolliert',
    toastWarrantyAdded: 'Garantie gespeichert',
    toastReceiptAdded: 'Beleg lokal gespeichert',
    toastDeleted: 'Eintrag gelöscht',
    toastExported: 'Backup exportiert',
    toastImported: 'Backup erfolgreich importiert',
    toastImportError: 'Ungültige JSON-Datei',
    toastDemoReset: 'Beispieldaten wiederhergestellt'
  },
  ja: {
    appSubtitle: '100%オフライン・サブスク不要・ローカル保存',
    dyslexicBtn: '読みやすい表示',
    tabBills: '請求書・税金',
    tabWarranties: '保証書',
    tabReceipts: '領収書保管庫',
    tabSummary: '集計・バックアップ',
    kpiMonthlyBills: '月間見込み支出',
    kpiUrgentBills: '期限切れ・緊急 (≤5日)',
    kpiActiveWarranties: '有効な保証',
    kpiSavedReceipts: '保存済み領収書',
    addBillTitle: '請求書・税金を追加',
    labelName: '項目名',
    labelCategory: 'カテゴリ',
    labelAmount: '金額',
    labelDueDate: '支払期限',
    labelRecurrence: '周期',
    catUtilities: '光熱・通信',
    catTaxes: '税金',
    catHousing: '住居',
    catInsurance: '保険',
    catPurchase: '購入・保証',
    catOther: 'その他',
    recMonthly: '毎月',
    recBimonthly: '隔月',
    recAnnual: '年次',
    recOnce: '一回のみ',
    btnAddBill: '期限を保存',
    billRadarTitle: '支払期限レーダー',
    searchBillsPlaceholder: '請求書や税金を検索...',
    filterAll: 'すべてのカテゴリ',
    addWarrantyTitle: '製品保証を登録',
    labelProduct: '製品名',
    labelStore: '購入店舗',
    labelPurchaseDate: '購入日',
    labelWarrantyMonths: '保証月数',
    labelSerial: 'シリアル・請求番号',
    btnAddWarranty: '保証を保存',
    warrantiesListTitle: '登録済み保証書',
    searchWarrantyPlaceholder: '製品名・店舗・番号で検索...',
    addReceiptTitle: 'ローカル領収書を保存',
    labelReceiptTitle: '内容・店舗',
    labelDate: '日付',
    labelNote: 'メモ・番号',
    labelPhoto: '写真 (任意・自動圧縮)',
    btnAddReceipt: '保管庫へ保存',
    receiptsVaultTitle: 'ローカル領収書保管庫',
    searchReceiptPlaceholder: '領収書を検索...',
    summaryChartTitle: 'カテゴリ別の月間見込み支出',
    backupTitle: 'バックアップと移行 (100%ローカル)',
    backupDesc: 'データは端末外に送信されません。いつでもJSONやCSVで書き出せます。',
    btnExportJson: 'JSON出力',
    btnExportCsv: 'CSV出力',
    btnImportJson: 'JSON読込',
    btnResetDemo: 'デモデータを復元',
    btnClose: '閉じる',
    btnPaid: '支払済',
    btnDelete: '削除',
    badgeOverdue: '期限切れ',
    badgeUrgent: '緊急',
    badgeSoon: 'まもなく',
    badgeOk: '余裕あり',
    badgeExpired: '保証終了',
    daysLeft: '日残り',
    daysAgo: '日超過',
    dueLabel: '期限',
    expiresLabel: '保証期限',
    emptyBills: '請求書や税金はありません。',
    emptyWarranties: '保証書はありません。',
    emptyReceipts: '領収書はありません。',
    emptyChart: '請求書を追加するとカテゴリ別集計が表示されます。',
    toastBillAdded: '期限を保存しました',
    toastBillPaid: '領収書に記録し次回期限を更新しました',
    toastBillPaidOnce: '一回限りの支払いを記録しました',
    toastWarrantyAdded: '保証書を保存しました',
    toastReceiptAdded: '領収書を保存しました',
    toastDeleted: '削除しました',
    toastExported: 'バックアップを書き出しました',
    toastImported: 'バックアップを読み込みました',
    toastImportError: '無効なJSONファイルです',
    toastDemoReset: 'デモデータを復元しました'
  }
};

function offsetDate(days) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function defaultState() {
  return {
    settings: { lang: 'es', theme: 'slate', dyslexic: false },
    bills: [
      { id: 'b1', name: 'Energía Eléctrica', category: 'utilities', amount: 42.5, dueDate: offsetDate(3), recurrence: 'bimonthly' },
      { id: 'b2', name: 'Impuesto Municipal / ABL', category: 'taxes', amount: 28.0, dueDate: offsetDate(9), recurrence: 'monthly' },
      { id: 'b3', name: 'Internet Fibra 300Mb', category: 'utilities', amount: 31.0, dueDate: offsetDate(18), recurrence: 'monthly' },
      { id: 'b4', name: 'Seguro del Hogar', category: 'insurance', amount: 240.0, dueDate: offsetDate(45), recurrence: 'annual' }
    ],
    warranties: [
      { id: 'w1', product: 'Notebook Pro 15"', store: 'TechStore Central', purchaseDate: offsetDate(-140), months: 12, serial: 'SN-VP-99421' },
      { id: 'w2', product: 'Heladera Inverter 380L', store: 'ElectroHogar', purchaseDate: offsetDate(-40), months: 24, serial: 'FAC-A-004192' }
    ],
    receipts: [
      { id: 'r1', title: 'Pago Internet Fibra (Mes anterior)', category: 'utilities', amount: 31.0, date: offsetDate(-12), note: 'Comp. #77812', imageData: '' },
      { id: 'r2', title: 'Compra Notebook Pro 15"', category: 'purchase', amount: 890.0, date: offsetDate(-140), note: 'Factura A-0001-0029481', imageData: '' }
    ]
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.bills) || !Array.isArray(parsed.warranties) || !Array.isArray(parsed.receipts)) {
      return defaultState();
    }
    parsed.settings = Object.assign({ lang: 'es', theme: 'slate', dyslexic: false }, parsed.settings || {});
    return parsed;
  } catch {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function t(key) {
  const pack = I18N[state.settings.lang] || I18N.es;
  return pack[key] || I18N.es[key] || key;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function daysDiffFromToday(isoDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(isoDate + 'T00:00:00');
  return Math.round((target - today) / 86400000);
}

function addMonths(isoDate, months) {
  const d = new Date(isoDate + 'T00:00:00');
  const day = d.getDate();
  d.setMonth(d.getMonth() + months);
  if (d.getDate() < day) d.setDate(0);
  return d.toISOString().slice(0, 10);
}

function advanceDueDate(isoDate, recurrence) {
  if (recurrence === 'monthly') return addMonths(isoDate, 1);
  if (recurrence === 'bimonthly') return addMonths(isoDate, 2);
  if (recurrence === 'annual') return addMonths(isoDate, 12);
  return isoDate;
}

function monthlyEquivalent(bill) {
  const amt = Number(bill.amount) || 0;
  if (bill.recurrence === 'bimonthly') return amt / 2;
  if (bill.recurrence === 'annual') return amt / 12;
  if (bill.recurrence === 'once') return 0;
  return amt;
}

function formatMoney(val) {
  return '$' + (Number(val) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function categoryLabel(cat) {
  const map = {
    utilities: 'catUtilities',
    taxes: 'catTaxes',
    housing: 'catHousing',
    insurance: 'catInsurance',
    purchase: 'catPurchase',
    other: 'catOther'
  };
  return t(map[cat] || 'catOther');
}

function recurrenceLabel(rec) {
  const map = {
    monthly: 'recMonthly',
    bimonthly: 'recBimonthly',
    annual: 'recAnnual',
    once: 'recOnce'
  };
  return t(map[rec] || 'recMonthly');
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function applySettings() {
  document.documentElement.lang = state.settings.lang;
  document.body.dataset.theme = state.settings.theme;
  document.body.classList.toggle('dyslexic-mode', Boolean(state.settings.dyslexic));
  document.getElementById('langSelect').value = state.settings.lang;
  document.getElementById('themeSelect').value = state.settings.theme;
  document.getElementById('dyslexicToggle').classList.toggle('active', Boolean(state.settings.dyslexic));

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
}

function renderKPIs() {
  const monthlyTotal = state.bills.reduce((sum, b) => sum + monthlyEquivalent(b), 0);
  const urgentCount = state.bills.filter((b) => daysDiffFromToday(b.dueDate) <= 5).length;
  const activeWarranties = state.warranties.filter((w) => {
    const exp = addMonths(w.purchaseDate, Number(w.months) || 0);
    return daysDiffFromToday(exp) >= 0;
  }).length;

  document.getElementById('kpiMonthlyAmount').textContent = formatMoney(monthlyTotal);
  document.getElementById('kpiUrgentCount').textContent = String(urgentCount);
  document.getElementById('kpiWarrantyCount').textContent = String(activeWarranties);
  document.getElementById('kpiReceiptCount').textContent = String(state.receipts.length);
}

function renderBills() {
  const container = document.getElementById('billsList');
  const q = document.getElementById('billSearch').value.trim().toLowerCase();
  const cat = document.getElementById('billFilterCat').value;

  const filtered = state.bills
    .filter((b) => (cat === 'all' || b.category === cat) && (!q || b.name.toLowerCase().includes(q)))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state">${escapeHtml(t('emptyBills'))}</div>`;
    return;
  }

  container.innerHTML = filtered.map((b) => {
    const diff = daysDiffFromToday(b.dueDate);
    let badgeClass = 'badge-ok';
    let badgeText = `${t('badgeOk')} (${diff}${t('daysLeft')})`;
    if (diff < 0) {
      badgeClass = 'badge-overdue';
      badgeText = `${t('badgeOverdue')} (${Math.abs(diff)}${t('daysAgo')})`;
    } else if (diff <= 5) {
      badgeClass = 'badge-urgent';
      badgeText = `${t('badgeUrgent')} (${diff}${t('daysLeft')})`;
    } else if (diff <= 14) {
      badgeClass = 'badge-soon';
      badgeText = `${t('badgeSoon')} (${diff}${t('daysLeft')})`;
    }

    return `
      <div class="item-row">
        <div class="item-main">
          <div class="item-title">
            <span>${escapeHtml(b.name)}</span>
            <span class="badge ${badgeClass}">${escapeHtml(badgeText)}</span>
          </div>
          <div class="item-meta">
            ${escapeHtml(categoryLabel(b.category))} · ${escapeHtml(recurrenceLabel(b.recurrence))} · ${escapeHtml(t('dueLabel'))}: <strong>${escapeHtml(b.dueDate)}</strong> · <strong>${escapeHtml(formatMoney(b.amount))}</strong>
          </div>
        </div>
        <div class="item-actions">
          <button type="button" class="btn btn-primary btn-sm" data-action="pay-bill" data-id="${escapeHtml(b.id)}">${escapeHtml(t('btnPaid'))}</button>
          <button type="button" class="btn btn-danger btn-sm" data-action="del-bill" data-id="${escapeHtml(b.id)}">${escapeHtml(t('btnDelete'))}</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderWarranties() {
  const container = document.getElementById('warrantiesList');
  const q = document.getElementById('warrantySearch').value.trim().toLowerCase();

  const items = state.warranties
    .map((w) => ({ ...w, expDate: addMonths(w.purchaseDate, Number(w.months) || 0) }))
    .filter((w) => !q || w.product.toLowerCase().includes(q) || w.store.toLowerCase().includes(q) || (w.serial || '').toLowerCase().includes(q))
    .sort((a, b) => a.expDate.localeCompare(b.expDate));

  if (!items.length) {
    container.innerHTML = `<div class="empty-state">${escapeHtml(t('emptyWarranties'))}</div>`;
    return;
  }

  container.innerHTML = items.map((w) => {
    const diff = daysDiffFromToday(w.expDate);
    let badgeClass = 'badge-ok';
    let badgeText = `${diff}${t('daysLeft')}`;
    if (diff < 0) {
      badgeClass = 'badge-overdue';
      badgeText = t('badgeExpired');
    } else if (diff <= 30) {
      badgeClass = 'badge-urgent';
      badgeText = `${t('badgeUrgent')} (${diff}${t('daysLeft')})`;
    } else if (diff <= 90) {
      badgeClass = 'badge-soon';
      badgeText = `${diff}${t('daysLeft')}`;
    }

    return `
      <div class="item-row">
        <div class="item-main">
          <div class="item-title">
            <span>${escapeHtml(w.product)}</span>
            <span class="badge ${badgeClass}">${escapeHtml(badgeText)}</span>
          </div>
          <div class="item-meta">
            ${escapeHtml(w.store)} · ${escapeHtml(t('expiresLabel'))}: <strong>${escapeHtml(w.expDate)}</strong> (${escapeHtml(w.months)}m)${w.serial ? ' · ' + escapeHtml(w.serial) : ''}
          </div>
        </div>
        <div class="item-actions">
          <button type="button" class="btn btn-danger btn-sm" data-action="del-warranty" data-id="${escapeHtml(w.id)}">${escapeHtml(t('btnDelete'))}</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderReceipts() {
  const container = document.getElementById('receiptsList');
  const q = document.getElementById('receiptSearch').value.trim().toLowerCase();
  const cat = document.getElementById('receiptFilterCat').value;

  const filtered = state.receipts
    .filter((r) => (cat === 'all' || r.category === cat) && (!q || r.title.toLowerCase().includes(q) || (r.note || '').toLowerCase().includes(q)))
    .sort((a, b) => b.date.localeCompare(a.date));

  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state">${escapeHtml(t('emptyReceipts'))}</div>`;
    return;
  }

  container.innerHTML = filtered.map((r) => `
    <div class="item-row">
      ${r.imageData ? `<img class="receipt-thumb" src="${r.imageData}" alt="${escapeHtml(r.title)}" data-action="view-photo" data-id="${escapeHtml(r.id)}" />` : ''}
      <div class="item-main">
        <div class="item-title">${escapeHtml(r.title)}</div>
        <div class="item-meta">
          ${escapeHtml(categoryLabel(r.category))} · ${escapeHtml(r.date)} · <strong>${escapeHtml(formatMoney(r.amount))}</strong>${r.note ? ' · ' + escapeHtml(r.note) : ''}
        </div>
      </div>
      <div class="item-actions">
        <button type="button" class="btn btn-danger btn-sm" data-action="del-receipt" data-id="${escapeHtml(r.id)}">${escapeHtml(t('btnDelete'))}</button>
      </div>
    </div>
  `).join('');
}

function renderSummaryChart() {
  const container = document.getElementById('categoryChart');
  const totals = {};
  state.bills.forEach((b) => {
    const val = monthlyEquivalent(b);
    if (val > 0) totals[b.category] = (totals[b.category] || 0) + val;
  });

  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  if (!entries.length) {
    container.innerHTML = `<div class="empty-state">${escapeHtml(t('emptyChart'))}</div>`;
    return;
  }

  const maxVal = Math.max(...entries.map((e) => e[1]), 1);
  container.innerHTML = entries.map(([cat, val]) => {
    const pct = Math.max(4, Math.round((val / maxVal) * 100));
    return `
      <div class="bar-row">
        <span>${escapeHtml(categoryLabel(cat))}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        <strong>${escapeHtml(formatMoney(val))}</strong>
      </div>
    `;
  }).join('');
}

function renderAll() {
  applySettings();
  renderKPIs();
  renderBills();
  renderWarranties();
  renderReceipts();
  renderSummaryChart();
}

function compressImageFile(file) {
  return new Promise((resolve) => {
    if (!file) return resolve('');
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.68));
      };
      img.onerror = () => resolve('');
      img.src = reader.result;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportCsv() {
  const rows = [['Type', 'Name', 'Category', 'Amount', 'Date', 'Extra']];
  state.bills.forEach((b) => rows.push(['Bill', b.name, b.category, b.amount, b.dueDate, b.recurrence]));
  state.warranties.forEach((w) => rows.push(['Warranty', w.product, w.store, '', w.purchaseDate, `${w.months}m ${w.serial || ''}`.trim()]));
  state.receipts.forEach((r) => rows.push(['Receipt', r.title, r.category, r.amount, r.date, r.note || '']));
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  downloadFile(`vaultdoc-pro-${offsetDate(0)}.csv`, csv, 'text/csv;charset=utf-8');
  showToast(t('toastExported'));
}

function initEvents() {
  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`panel-${btn.dataset.tab}`).classList.add('active');
    });
  });

  // Topbar controls
  document.getElementById('langSelect').addEventListener('change', (e) => {
    state.settings.lang = e.target.value;
    saveState();
    renderAll();
  });

  document.getElementById('themeSelect').addEventListener('change', (e) => {
    state.settings.theme = e.target.value;
    saveState();
    applySettings();
  });

  document.getElementById('dyslexicToggle').addEventListener('click', () => {
    state.settings.dyslexic = !state.settings.dyslexic;
    saveState();
    applySettings();
  });

  // Forms
  document.getElementById('billForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.bills.push({
      id: 'b_' + Date.now(),
      name: document.getElementById('billName').value.trim(),
      category: document.getElementById('billCategory').value,
      amount: parseFloat(document.getElementById('billAmount').value) || 0,
      dueDate: document.getElementById('billDueDate').value,
      recurrence: document.getElementById('billRecurrence').value
    });
    e.target.reset();
    document.getElementById('billDueDate').value = offsetDate(7);
    saveState();
    renderAll();
    showToast(t('toastBillAdded'));
  });

  document.getElementById('warrantyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.warranties.push({
      id: 'w_' + Date.now(),
      product: document.getElementById('warProduct').value.trim(),
      store: document.getElementById('warStore').value.trim(),
      purchaseDate: document.getElementById('warPurchaseDate').value,
      months: parseInt(document.getElementById('warMonths').value, 10) || 12,
      serial: document.getElementById('warSerial').value.trim()
    });
    e.target.reset();
    document.getElementById('warPurchaseDate').value = offsetDate(0);
    document.getElementById('warMonths').value = '12';
    saveState();
    renderAll();
    showToast(t('toastWarrantyAdded'));
  });

  document.getElementById('receiptForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById('recImage');
    const imageData = fileInput.files && fileInput.files[0] ? await compressImageFile(fileInput.files[0]) : '';
    state.receipts.push({
      id: 'r_' + Date.now(),
      title: document.getElementById('recTitle').value.trim(),
      category: document.getElementById('recCategory').value,
      amount: parseFloat(document.getElementById('recAmount').value) || 0,
      date: document.getElementById('recDate').value,
      note: document.getElementById('recNote').value.trim(),
      imageData
    });
    e.target.reset();
    document.getElementById('recDate').value = offsetDate(0);
    saveState();
    renderAll();
    showToast(t('toastReceiptAdded'));
  });

  // Filters
  ['billSearch', 'billFilterCat'].forEach((id) => document.getElementById(id).addEventListener('input', renderBills));
  document.getElementById('warrantySearch').addEventListener('input', renderWarranties);
  ['receiptSearch', 'receiptFilterCat'].forEach((id) => document.getElementById(id).addEventListener('input', renderReceipts));

  // Delegated actions
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    const id = target.dataset.id;

    if (action === 'pay-bill') {
      const idx = state.bills.findIndex((b) => b.id === id);
      if (idx === -1) return;
      const bill = state.bills[idx];
      state.receipts.push({
        id: 'r_' + Date.now(),
        title: bill.name,
        category: bill.category,
        amount: bill.amount,
        date: offsetDate(0),
        note: `${t('dueLabel')}: ${bill.dueDate}`,
        imageData: ''
      });
      if (bill.recurrence === 'once') {
        state.bills.splice(idx, 1);
        showToast(t('toastBillPaidOnce'));
      } else {
        bill.dueDate = advanceDueDate(bill.dueDate, bill.recurrence);
        showToast(t('toastBillPaid'));
      }
      saveState();
      renderAll();
    } else if (action === 'del-bill') {
      state.bills = state.bills.filter((b) => b.id !== id);
      saveState();
      renderAll();
      showToast(t('toastDeleted'));
    } else if (action === 'del-warranty') {
      state.warranties = state.warranties.filter((w) => w.id !== id);
      saveState();
      renderAll();
      showToast(t('toastDeleted'));
    } else if (action === 'del-receipt') {
      state.receipts = state.receipts.filter((r) => r.id !== id);
      saveState();
      renderAll();
      showToast(t('toastDeleted'));
    } else if (action === 'view-photo') {
      const rec = state.receipts.find((r) => r.id === id);
      if (rec && rec.imageData) {
        document.getElementById('photoModalImg').src = rec.imageData;
        document.getElementById('photoModal').classList.add('open');
      }
    }
  });

  // Photo modal close
  document.getElementById('closePhotoModal').addEventListener('click', () => {
    document.getElementById('photoModal').classList.remove('open');
  });
  document.getElementById('photoModal').addEventListener('click', (e) => {
    if (e.target.id === 'photoModal') document.getElementById('photoModal').classList.remove('open');
  });

  // Backup actions
  document.getElementById('btnExportJson').addEventListener('click', () => {
    downloadFile(`vaultdoc-pro-backup-${offsetDate(0)}.json`, JSON.stringify(state, null, 2), 'application/json');
    showToast(t('toastExported'));
  });

  document.getElementById('btnExportCsv').addEventListener('click', exportCsv);

  document.getElementById('importJsonInput').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (!Array.isArray(imported.bills) || !Array.isArray(imported.warranties) || !Array.isArray(imported.receipts)) {
          throw new Error('Schema');
        }
        state = {
          settings: Object.assign({ lang: 'es', theme: 'slate', dyslexic: false }, imported.settings || state.settings),
          bills: imported.bills,
          warranties: imported.warranties,
          receipts: imported.receipts
        };
        saveState();
        renderAll();
        showToast(t('toastImported'));
      } catch {
        showToast(t('toastImportError'));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  document.getElementById('btnResetDemo').addEventListener('click', () => {
    const curSettings = { ...state.settings };
    state = defaultState();
    state.settings = curSettings;
    saveState();
    renderAll();
    showToast(t('toastDemoReset'));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('billDueDate').value = offsetDate(7);
  document.getElementById('warPurchaseDate').value = offsetDate(0);
  document.getElementById('recDate').value = offsetDate(0);
  initEvents();
  renderAll();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
