/**
 * TOEIC 多益英語：Part 7 雙篇與多篇閱讀對照資料庫 (Double Passage Practice Data)
 * 專門訓練橫跨 Passage 1 (如合約/廣告) 與 Passage 2 (如電子郵件/發票) 的交叉推論與同義替換。
 */

export interface DoublePassageSet {
  id: string
  title: string
  titleJa: string
  scenario: string
  passage1: {
    type: 'Advertisement' | 'Email' | 'Contract' | 'Schedule' | 'Policy'
    heading: string
    content: string
  }
  passage2: {
    type: 'Email' | 'Invoice' | 'Review' | 'Memo'
    heading: string
    content: string
  }
  questions: Array<{
    id: string
    question: string
    questionJa: string
    options: string[]
    correctIndex: number
    clueLocation: string
    explanationZh: string
    explanationJa: string
  }>
  synonymMatches: Array<{
    wordInP1: string
    wordInP2: string
    meaningZh: string
    meaningJa: string
  }>
}

export const DOUBLE_PASSAGE_SETS: DoublePassageSet[] = [
  {
    id: 'dp-procurement-logistics',
    title: '辦公設備採購合約與配送變更通知',
    titleJa: 'オフィス設備購入契約と配送変更通知（Passage 1 & 2）',
    scenario: 'Corporate Purchasing & Logistics Cross-referencing',
    passage1: {
      type: 'Contract',
      heading: 'Standard Supply Agreement · Section 4 (Delivery Terms)',
      content: `Apex Office Solutions agrees to deliver 50 ergonomic executive chairs (Model EX-200, $110 per chair) to Nexus Tech Headquarters by October 15. Orders exceeding $5,000 qualify for complimentary expedited freight on any day. Weekend deliveries incur a separate $150 handling surcharge, even when freight is free. Payment is due within 30 days of receiving the final shipment.`,
    },
    passage2: {
      type: 'Email',
      heading: 'From: logistics@nexus-tech.com | To: orders@apex-solutions.com',
      content: `Dear Apex Team,\n\nRegarding our purchase order #NX-8842 for the 50 executive chairs, our new office renovation has concluded ahead of schedule. We would like to request that the shipment be delivered on Saturday, October 11 instead of the original date. Please confirm whether the complimentary freight still applies and include any necessary surcharge on the final invoice.\n\nBest regards,\nClara Vance\nProcurement Lead, Nexus Tech`,
    },
    questions: [
      {
        id: 'dp-q1',
        question: 'What is the total delivery surcharge that Nexus Tech will incur for the revised date?',
        questionJa: '配送日変更に伴い、Nexus Techに発生する追加手数料はいくらですか？',
        options: ['$0', '$50', '$150', '$200'],
        correctIndex: 2,
        clueLocation: 'Passage 1 mentions weekend delivery surcharge is $150; Passage 2 requests delivery on Saturday, Oct 11.',
        explanationZh: '第1篇提及週末配送需加收 $150 手續費；第2篇 Clara 請求改在 10/11 (週六) 送達，故需支付 $150。',
        explanationJa: '第1文で週末配送には150ドルの追加手数料が発生するとあり、第2文で土曜日（10月11日）への変更を依頼しているため、150ドルが正解です。',
      },
      {
        id: 'dp-q2',
        question: 'Why does Clara Vance request an earlier delivery?',
        questionJa: 'Clara Vanceが早期配送を依頼した理由は何ですか？',
        options: [
          'The old chairs were damaged',
          'Office renovation was completed early',
          'A corporate audit was scheduled',
          'Apex offered a special discount',
        ],
        correctIndex: 1,
        clueLocation: 'Passage 2: "our new office renovation has concluded ahead of schedule."',
        explanationZh: '第2篇明確說明「辦公室裝修提前完工 (renovation concluded ahead of schedule)」。此為直接事實推論，其他選項在兩篇中均無提及，屬 distractor。',
        explanationJa: '第2文に「オフィス改装が予定より早く完了したため」と明記されています。他の選択肢は両パッセージに記載なし。',
      },
      {
        id: 'dp-q3',
        question: 'Does the complimentary expedited freight still apply after the date change?',
        questionJa: '配送日変更後も無料の速達配送は適用されますか？',
        options: ['Yes, always', 'Yes, but weekend handling is billed separately', 'Only if over $10,000', 'It depends on payment terms'],
        correctIndex: 1,
        clueLocation: 'The agreement covers expedited freight on any day. Saturday handling is a separate fee.',
        explanationZh: '週六仍適用免運優惠。合約將加急運費和週末處理費分開計算，因此仍須支付 150 美元的處理費。',
        explanationJa: '速達送料は土曜日も無料です。ただし、週末の取扱手数料150ドルは別途かかります。',
      },
      {
        id: 'dp-q4',
        question: 'What delivery deadline does the original agreement specify?',
        questionJa: '元の契約で定められた配送期限はいつですか？',
        options: ['October 11', 'October 15', 'October 30', 'November 1'],
        correctIndex: 1,
        clueLocation: 'The agreement says “by October 15”. The request for October 11 is a proposed change.',
        explanationZh: 'by October 15 表示最遲於 10 月 15 日送達。信中提出的 10 月 11 日是希望改送的日期。',
        explanationJa: '10月15日は契約上の配送期限で、10月11日は変更希望日です。',
      },
      {
        id: 'dp-q5',
        question: 'Which party is responsible for confirming the surcharge on the invoice?',
        questionJa: '請求書に手数料を記載して確認するのはどの当事者ですか？',
        options: ['Nexus Tech', 'Apex Office Solutions', 'Both equally', 'Neither'],
        correctIndex: 1,
        clueLocation: 'P2: "Please confirm whether the complimentary freight still applies and include any necessary surcharge on the final invoice." Addressed to Apex.',
        explanationZh: '第2篇 Clara 直接要求 Apex Team 確認並將 surcharge 列入最終 invoice，顯示 Apex 負責處理與確認費用。',
        explanationJa: '第2文でApex Teamに確認とsurchargeの記載を依頼しているため、Apexが責任を負う。',
      },
      {
        id: 'dp-q6',
        question: 'What inference can be drawn about the total order value?',
        questionJa: '注文総額についてどのような推論ができますか？',
        options: ['Under $5,000', 'Exactly $5,000', 'Over $5,000', 'Cannot be determined'],
        correctIndex: 2,
        clueLocation: 'Use the unit price in the agreement and the quantity confirmed in the email.',
        explanationZh: '信中確認訂購 50 張椅子，合約單價為 110 美元。貨款為 5,500 美元，超過 5,000 美元的門檻。',
        explanationJa: 'メールの注文数50脚に契約の単価110ドルを掛けると5,500ドルとなり、5,000ドルを超えます。',
      },
      {
        id: 'dp-q7',
        question: 'How does the payment term interact with the delivery change?',
        questionJa: '支払い条件は配送変更とどのように連動しますか？',
        options: ['Payment due in 15 days', 'Payment due within 30 days of receiving the final shipment', 'No payment until delivery', 'Payment in advance only'],
        correctIndex: 1,
        clueLocation: 'Payment is due within 30 days of receiving the final shipment.',
        explanationZh: '最後一批貨實際收訖後 30 天內付款。改期不影響天數，但收貨日改變會使付款期限跟著移動。',
        explanationJa: '最終便を受領してから30日以内です。期間は同じでも、受領日が変われば支払期限も移動します。',
      },
    ],
    synonymMatches: [
      {
        wordInP1: 'conclude',
        wordInP2: 'finish / complete',
        meaningZh: '完成、結束',
        meaningJa: '完了する、終わる',
      },
      {
        wordInP1: 'complimentary',
        wordInP2: 'free of charge',
        meaningZh: '免費贈送的',
        meaningJa: '無料の',
      },
    ],
  },
]
