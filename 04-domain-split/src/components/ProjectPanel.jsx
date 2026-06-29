import React, { memo } from 'react';
import { useDashboard, useProject } from '../context/contexts';
import { useRenderCount } from '../hooks/useRenderCount';

function ProjectView({ project }) {
  const renderCount = useRenderCount('ProjectPanel');

  return (
    <div className="panel sub-panel project-panel">
      <div className="panel-header">
        <h3>📂 Project Config</h3>
        <span className="badge render-badge">Render: {renderCount}</span>
      </div>
      <div className="panel-body">
        <div className="field-group">
          <span className="field-label">Project Name</span>
          <span className="field-value highlight">{project.name}</span>
        </div>
        <div className="field-group">
          <span className="field-label">Visibility</span>
          <span className={`badge visibility-badge ${project.visibility}`}>
            {project.visibility.toUpperCase()}
          </span>
        </div>
        <div className="field-group">
          <span className="field-label">Repository URL</span>
          <code className="field-value repo-code">{project.repositoryUrl}</code>
        </div>
      </div>
    </div>
  );
}

export const ProjectPanelBefore = memo(function ProjectPanelBefore() {
  const { project } = useDashboard();
  return <ProjectView project={project} />;
});

export const ProjectPanelAfter = memo(function ProjectPanelAfter() {
  const { project } = useProject(); // Wait, let's verify if userValue is passed as {project, updateProject} or just project!
  // In AppProviders.jsx, we can pass userValue/projectValue as {project} or project directly. Let's make sure it matches what is returned.
  // In contexts.jsx: ProjectContext will hold {project, setProject} or we can pass just the value/handler. Let's check what is in AppProviders.jsx:
  // Let's pass { project, setProject } or just { project }? The contexts are read-only in this layout since updating is done in App.jsx. Let's pass { project } or just project?
  // Let's pass { project } for consistency, or just the state object itself. Let's look at the instruction:
  // "AFTER: ProjectPanelAfter consumes useProject().project"
  // Let's pass { project } as context value, so we extract { project } = useProject()! That is clean.
  return <ProjectView project={project} />;
});
