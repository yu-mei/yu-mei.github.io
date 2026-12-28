require 'jekyll/scholar'

# Resolve the same BibTeX preview field used by the publication cards.
module Jekyll
  class PublicationPreviewTag < Scholar::ReferenceTag
    def render(context)
      set_context_to context
      entry = bibliography[keys.first]
      entry[:preview].to_s if entry
    end
  end
end

Liquid::Template.register_tag('publication_preview', Jekyll::PublicationPreviewTag)
