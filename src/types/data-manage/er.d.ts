export interface Field {
  name: string
  type: string
  pk?: boolean
  fk?: { table: string; field: string }
}
export interface Table {
  id: string
  name: string
  fields: Field[]
}
export interface FK {
  fromTable: string
  fromField: string
  toTable: string
  toField: string
}
export {}
