# Keep the theme's original examples available by URL without advertising them
# as the author's work. New posts and projects remain indexable by default.
Jekyll::Hooks.register :site, :pre_render do |site|
  site.collections.fetch("news").docs.each do |item|
    next unless item.data["inline"] && item.data["layout"] == "post"

    item.data["layout"] = "academic"
    item.data["title"] = item.date.strftime("%B %-d, %Y")
    item.data["description"] = item.content.strip.delete("*_")
  end

  examples = %w[2018-12-22-distill.md 2021-07-04-diagrams.md 2022-02-01-redirect.md
                the_godfather.md data-science-fundamentals.md introduction-to-machine-learning.md]
  example = lambda do |doc|
    Array(doc.data["categories"]).include?("sample-posts") ||
      examples.include?(File.basename(doc.path)) ||
      (doc.collection.label == "projects" && doc.data["title"].to_s.match?(/\Aproject [1-9]\b/))
  end
  mark_example = lambda do |page|
    page.data["sitemap"] = false
    page.data["template_example"] = true
  end
  site.documents.select(&example).each(&mark_example)

  archives = { "posts" => "/blog/", "books" => "/books/", "teachings" => "/teaching/" }
  sample_archives = archives.filter_map do |name, prefix|
    prefix if site.collections.fetch(name).docs.all?(&example)
  end
  site.pages.each do |page|
    next unless page.url.start_with?(*sample_archives) || %w[/people/ /_pages/dropdown/].include?(page.url)

    mark_example.call(page)
  end
end
