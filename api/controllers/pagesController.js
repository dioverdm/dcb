import { query, queryOne } from '../config/database.js';

// Get all pages
export async function getPages(req, res) {
  try {
    const { status = 'published' } = req.query;
    
    const pages = await query(
      'SELECT * FROM cms_pages WHERE status = ? ORDER BY `order` ASC, title ASC',
      [status]
    );
    
    res.json({
      success: true,
      data: pages
    });
  } catch (error) {
    console.error('Get pages error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener páginas'
    });
  }
}

// Get single page
export async function getPage(req, res) {
  try {
    const { slug } = req.params;
    
    const page = await queryOne(
      'SELECT * FROM cms_pages WHERE slug = ? AND status = "published"',
      [slug]
    );
    
    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Página no encontrada'
      });
    }
    
    res.json({
      success: true,
      data: page
    });
  } catch (error) {
    console.error('Get page error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener página'
    });
  }
}

// Create page (Admin only)
export async function createPage(req, res) {
  try {
    const { title, content, metaDescription, metaKeywords, showInFooter, order } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Título y contenido son requeridos'
      });
    }
    
    // Generate slug
    let slug = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    // Check if slug exists
    let slugCount = 0;
    let finalSlug = slug;
    while (true) {
      const existing = await queryOne('SELECT id FROM cms_pages WHERE slug = ?', [finalSlug]);
      if (!existing) break;
      slugCount++;
      finalSlug = `${slug}-${slugCount}`;
    }
    
    const result = await query(
      `INSERT INTO cms_pages (title, slug, content, meta_description, meta_keywords, show_in_footer, \`order\`, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'published')`,
      [
        title,
        finalSlug,
        content,
        metaDescription || null,
        metaKeywords || null,
        showInFooter ? '1' : '0',
        order || 0
      ]
    );
    
    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'create_page', ?, 'info')`,
      [req.user.id, `Página creada: ${title}`]
    );
    
    res.status(201).json({
      success: true,
      message: 'Página creada exitosamente',
      data: {
        id: result.insertId,
        slug: finalSlug
      }
    });
  } catch (error) {
    console.error('Create page error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear página'
    });
  }
}

// Update page (Admin only)
export async function updatePage(req, res) {
  try {
    const { id } = req.params;
    const { title, content, metaDescription, metaKeywords, showInFooter, order, status } = req.body;
    
    const page = await queryOne('SELECT * FROM cms_pages WHERE id = ?', [id]);
    
    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Página no encontrada'
      });
    }
    
    const updates = [];
    const params = [];
    
    if (title !== undefined) {
      updates.push('title = ?');
      params.push(title);
    }
    if (content !== undefined) {
      updates.push('content = ?');
      params.push(content);
    }
    if (metaDescription !== undefined) {
      updates.push('meta_description = ?');
      params.push(metaDescription);
    }
    if (metaKeywords !== undefined) {
      updates.push('meta_keywords = ?');
      params.push(metaKeywords);
    }
    if (showInFooter !== undefined) {
      updates.push('show_in_footer = ?');
      params.push(showInFooter ? '1' : '0');
    }
    if (order !== undefined) {
      updates.push('`order` = ?');
      params.push(order);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      params.push(status);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No hay campos para actualizar'
      });
    }
    
    params.push(id);
    await query(`UPDATE cms_pages SET ${updates.join(', ')} WHERE id = ?`, params);
    
    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'update_page', ?, 'info')`,
      [req.user.id, `Página actualizada: ${page.title}`]
    );
    
    res.json({
      success: true,
      message: 'Página actualizada exitosamente'
    });
  } catch (error) {
    console.error('Update page error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar página'
    });
  }
}

// Delete page (Admin only)
export async function deletePage(req, res) {
  try {
    const { id } = req.params;
    
    const page = await queryOne('SELECT * FROM cms_pages WHERE id = ?', [id]);
    
    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Página no encontrada'
      });
    }
    
    await query('DELETE FROM cms_pages WHERE id = ?', [id]);
    
    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'delete_page', ?, 'warning')`,
      [req.user.id, `Página eliminada: ${page.title}`]
    );
    
    res.json({
      success: true,
      message: 'Página eliminada exitosamente'
    });
  } catch (error) {
    console.error('Delete page error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar página'
    });
  }
}

export default {
  getPages,
  getPage,
  createPage,
  updatePage,
  deletePage
};
