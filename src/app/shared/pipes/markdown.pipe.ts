import { Pipe, PipeTransform } from '@angular/core';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({
  breaks: true,        // retourne à la ligne
  gfm: true,           // GitHub Markdown
});

@Pipe({ name: 'md', standalone: true })
export class MarkdownPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    const html = marked.parse(value ?? '') as string;
    return DOMPurify.sanitize(html);
  }
}
