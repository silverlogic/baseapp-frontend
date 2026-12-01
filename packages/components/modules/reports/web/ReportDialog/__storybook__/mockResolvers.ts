const reportTypeNode = (key: string, label: string, subTypes: [string, string][] = []) => ({
  id: `report-type-${key}`,
  key,
  label,
  subTypes: {
    edges: subTypes.map(([subKey, subLabel]) => ({
      node: { id: `report-type-${subKey}`, key: subKey, label: subLabel, parentType: null },
    })),
  },
})

/** Report types as the backend seeds them for comments, plus one with sub-types. */
export const mockResolvers = {
  ReportTypeConnection: () => ({
    edges: [
      { node: reportTypeNode('spam', 'Spam') },
      { node: reportTypeNode('inappropriate', 'Inappropriate') },
      {
        node: reportTypeNode('adult_content', 'Adult Content', [
          ['pornography', 'Pornography'],
          ['childAbuse', 'Child abuse'],
        ]),
      },
      { node: reportTypeNode('other', 'Other') },
    ],
  }),
  ReportCreatePayload: () => ({ errors: null }),
}
