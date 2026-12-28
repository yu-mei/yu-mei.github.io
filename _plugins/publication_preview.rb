require 'jekyll/scholar'

# Keep the research diagram's previews in sync with the publication cards.
module Jekyll
  class PublicationPreviewTag < Scholar::ReferenceTag
    def render(context)
      set_context_to context
      entry = bibliography[keys.first]
      context['paper_preview'] = entry && {
        'venue' => (entry[:journal] || entry[:booktitle]).to_s,
        'year' => entry[:year].to_s,
        'title' => entry[:title].to_s,
        'role' => author_role(entry),
        'media' => entry[:preview].to_s
      }
      ''
    end

    private

    def author_role(entry)
      position = entry.author&.find_index do |author|
        last_name = author.last.to_s.delete('*∗†‡§¶‖&^')
        config['last_name'].include?(last_name) && config['first_name'].include?(author.first.to_s)
      end
      ['First author', 'Second author'].fetch(position, 'Co-author') if position
    end
  end
end

Liquid::Template.register_tag('publication_preview', Jekyll::PublicationPreviewTag)
