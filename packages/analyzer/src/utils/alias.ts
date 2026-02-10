
export interface AliasConfig {
  prefix: string
  target: string
}

export const defaultAliases: AliasConfig[] = [
  {
    prefix: '@/',
    target: 'src/',
  },
]