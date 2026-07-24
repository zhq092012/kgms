export interface TableWithPageNoCardExpose {
  clearSelection: () => void
  getSelectionRows: () => any[] | undefined
  toggleRowSelection: (row: any, selected?: boolean, ignoreSelectable?: boolean) => void
}
