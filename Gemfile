source "https://rubygems.org"

# Jekyll 4 — built via GitHub Actions (see .github/workflows/pages.yml).
# This gives us current Jekyll + Sass instead of the frozen github-pages gem.
gem "jekyll", "~> 4.3"

# Plugins (kept in sync with _config.yml `plugins:`)
group :jekyll_plugins do
  gem "jekyll-feed",     "~> 0.17"
  gem "jekyll-seo-tag",  "~> 2.8"
  gem "jekyll-sitemap",  "~> 1.4"
end

# Windows / JRuby timezone data
platforms :mingw, :x64_mingw, :mswin, :jruby do
  gem "tzinfo", ">= 1", "< 3"
  gem "tzinfo-data"
end

# Faster file watching on Windows
gem "wdm", "~> 0.1.1", :platforms => [:mingw, :x64_mingw, :mswin]

# Ruby 3.4+ no longer ships these as default gems
gem "csv"
gem "base64"
gem "bigdecimal"
