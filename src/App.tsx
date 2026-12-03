/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ContactModal } from './components/Modals';
import { ReleasesBoard } from './components/ReleasesBoard';
import { SolDevFooter } from './components/SolDevFooter';
import { SolDevHero } from './components/SolDevHero';
import { SolDevNavbar } from './components/SolDevNavbar';
import { StorySection } from './components/StorySection';
import { ToolBentoGrid } from './components/ToolBentoGrid';
import { ToolDetailModal } from './components/ToolDetailModal';
import { CONTACT_EMAIL, TOOL_PROJECTS } from './data/soldevData';
import { fetchRepoReleaseInfo } from './services/githubService';
import { Locale, ReleaseInfo, ToolProject } from './types/soldev';

const LANG_STORAGE_KEY = 'aizz-language';

function getInitialLocale(): Locale {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'id';
  } catch {
    return 'id';
  }
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(getInitialLocale);
  const [cinemaMode, setCinemaMode] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ToolProject | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [releases, setReleases] = useState<Record<string, ReleaseInfo>>(() => {
    const initial: Record<string, ReleaseInfo> = {};
    TOOL_PROJECTS.forEach((tool) => {
      initial[tool.id] = {
        status: 'loading',
        latestTag: null,
        releaseUrl: null,
        assetName: null,
        assetDownloadUrl: null,
        assetSizeLabel: null,
        totalDownloads: 0,
        stars: null,
        updatedAt: null,
      };
    });
    return initial;
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, locale);
    } catch {
      // Ignore storage errors
    }
  }, [locale]);

  // Fetch live GitHub Releases for all 4 repositories in parallel
  useEffect(() => {
    let cancelled = false;
    Promise.all(
      TOOL_PROJECTS.map(async (tool) => {
        const info = await fetchRepoReleaseInfo(tool.repoSlug);
        return [tool.id, info] as const;
      })
    ).then((entries) => {
      if (cancelled) return;
      const next: Record<string, ReleaseInfo> = {};
      entries.forEach(([id, info]) => {
        next[id] = info;
      });
      setReleases(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Support deep-link URL hashes like #linkasd, #pingasd, #asdboost, #asdmonitoring
  useEffect(() => {
    const openFromHash = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (!hash) return;
      const match = TOOL_PROJECTS.find((t) => t.id === hash);
      if (match) setSelectedProject(match);
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, []);

  const handleSelectProject = (project: ToolProject) => {
    setSelectedProject(project);
    try {
      window.history.replaceState(null, '', `#${project.id}`);
    } catch {
      // Ignore history errors
    }
  };

  const handleCloseProject = () => {
    setSelectedProject(null);
    try {
      window.history.replaceState(null, '', window.location.pathname);
    } catch {
      // Ignore history errors
    }
  };

  const linkAsd = TOOL_PROJECTS[0];

  return (
    <div
      className={`min-h-screen bg-[#06060a] text-[#f4f4f6] transition-colors duration-300 ${
        cinemaMode ? 'obsidian-grid' : ''
      }`}
    >
      <SolDevNavbar locale={locale} cinemaMode={cinemaMode} />

      <main>
        <SolDevHero
          locale={locale}
          onChangeLocale={setLocale}
          cinemaMode={cinemaMode}
          onToggleCinema={() => setCinemaMode((prev) => !prev)}
          linkAsdRelease={releases[linkAsd.id]}
          onOpenLinkAsd={() => handleSelectProject(linkAsd)}
        />

        <ToolBentoGrid
          locale={locale}
          releases={releases}
          onSelectProject={handleSelectProject}
        />

        <ReleasesBoard
          locale={locale}
          releases={releases}
          onSelectProject={handleSelectProject}
        />

        <StorySection locale={locale} />
      </main>

      <SolDevFooter locale={locale} onContactClick={() => setContactOpen(true)} />

      <ToolDetailModal
        project={selectedProject}
        release={selectedProject ? releases[selectedProject.id] : undefined}
        locale={locale}
        onClose={handleCloseProject}
      />

      <ContactModal
        open={contactOpen}
        email={CONTACT_EMAIL}
        fullName="Aizz SolDev"
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}
