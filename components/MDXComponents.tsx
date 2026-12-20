import TOCInline from 'pliny/ui/TOCInline'
import Pre from 'pliny/ui/Pre'
import BlogNewsletterForm from 'pliny/ui/BlogNewsletterForm'
import type { MDXComponents } from 'mdx/types'
import Image from './Image'
import CustomLink from './Link'
import TableWrapper from './TableWrapper'
import Spoiler from './Spoiler'
import {
  HypomnemaBranchDiagram,
  HypomnemaResearchLink,
  HypomnemaValidationTable,
  HypomnemaWorkflow,
} from './HypomnemaFigures'

export const components: MDXComponents = {
  Image,
  TOCInline,
  a: CustomLink,
  pre: Pre,
  table: TableWrapper,
  BlogNewsletterForm,
  Spoiler,
  HypomnemaBranchDiagram,
  HypomnemaResearchLink,
  HypomnemaValidationTable,
  HypomnemaWorkflow,
}
