import { query, queryOne } from '../config/database.js';

// Get all articles
export async function getArticles(req, res) {
  try {
    const { page = 1, limit = 10, category, featured, status = 'published' } = req.query;
    const offset = (page - 1) * limit;

    let sql = `
      SELECT a.*, u.username as author_name, u.look as author_look
      FROM cms_articles a
      INNER JOIN users u ON a.author_id = u.id
      WHERE a.status = ?
    `;
    const params = [status];

    if (category) {
      sql += ' AND a.category = ?';
      params.push(category);
    }

    if (featured === '1') {
      sql += ' AND a.featured = "1"';
    }

    sql += ' ORDER BY a.published_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const articles = await query(sql, params);

    // Get total count
    let countSql = 'SELECT COUNT(*) as total FROM cms_articles WHERE status = ?';
    const countParams = [status];
    
    if (category) {
      countSql += ' AND category = ?';
      countParams.push(category);
    }
    
    if (featured === '1') {
      countSql += ' AND featured = "1"';
    }

    const [{ total }] = await query(countSql, countParams);

    res.json({
      success: true,
      data: {
        articles,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get articles error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener artículos'
    });
  }
}

// Get single article
export async function getArticle(req, res) {
  try {
    const { slug } = req.params;

    const article = await queryOne(
      `SELECT a.*, u.username as author_name, u.look as author_look, r.badge as author_badge
       FROM cms_articles a
       INNER JOIN users u ON a.author_id = u.id
       LEFT JOIN ranks r ON u.rank = r.id
       WHERE a.slug = ? AND a.status = 'published'`,
      [slug]
    );

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Artículo no encontrado'
      });
    }

    // Increment views
    await query('UPDATE cms_articles SET views = views + 1 WHERE id = ?', [article.id]);
    article.views += 1;

    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    console.error('Get article error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener artículo'
    });
  }
}

// Create article (Admin only)
export async function createArticle(req, res) {
  try {
    const { title, description, content, image, category, featured, allowComments } = req.body;
    const authorId = req.user.id;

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
      const existing = await queryOne('SELECT id FROM cms_articles WHERE slug = ?', [finalSlug]);
      if (!existing) break;
      slugCount++;
      finalSlug = `${slug}-${slugCount}`;
    }

    const result = await query(
      `INSERT INTO cms_articles (
        title, slug, description, content, image, author_id, category,
        featured, allow_comments, status, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', NOW())`,
      [
        title,
        finalSlug,
        description || '',
        content,
        image || null,
        authorId,
        category || 'news',
        featured ? '1' : '0',
        allowComments !== false ? '1' : '0'
      ]
    );

    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'create_article', ?, 'info')`,
      [authorId, `Artículo creado: ${title}`]
    );

    res.status(201).json({
      success: true,
      message: 'Artículo creado exitosamente',
      data: {
        id: result.insertId,
        slug: finalSlug
      }
    });
  } catch (error) {
    console.error('Create article error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear artículo'
    });
  }
}

// Update article (Admin only)
export async function updateArticle(req, res) {
  try {
    const { id } = req.params;
    const { title, description, content, image, category, featured, allowComments, status } = req.body;

    const article = await queryOne('SELECT * FROM cms_articles WHERE id = ?', [id]);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Artículo no encontrado'
      });
    }

    // Build update query
    const updates = [];
    const params = [];

    if (title !== undefined) {
      updates.push('title = ?');
      params.push(title);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }
    if (content !== undefined) {
      updates.push('content = ?');
      params.push(content);
    }
    if (image !== undefined) {
      updates.push('image = ?');
      params.push(image);
    }
    if (category !== undefined) {
      updates.push('category = ?');
      params.push(category);
    }
    if (featured !== undefined) {
      updates.push('featured = ?');
      params.push(featured ? '1' : '0');
    }
    if (allowComments !== undefined) {
      updates.push('allow_comments = ?');
      params.push(allowComments ? '1' : '0');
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
    await query(`UPDATE cms_articles SET ${updates.join(', ')} WHERE id = ?`, params);

    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'update_article', ?, 'info')`,
      [req.user.id, `Artículo actualizado: ${article.title}`]
    );

    res.json({
      success: true,
      message: 'Artículo actualizado exitosamente'
    });
  } catch (error) {
    console.error('Update article error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar artículo'
    });
  }
}

// Delete article (Admin only)
export async function deleteArticle(req, res) {
  try {
    const { id } = req.params;

    const article = await queryOne('SELECT * FROM cms_articles WHERE id = ?', [id]);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Artículo no encontrado'
      });
    }

    await query('DELETE FROM cms_articles WHERE id = ?', [id]);

    // Log action
    await query(
      `INSERT INTO cms_logs (user_id, action, description, severity) 
       VALUES (?, 'delete_article', ?, 'warning')`,
      [req.user.id, `Artículo eliminado: ${article.title}`]
    );

    res.json({
      success: true,
      message: 'Artículo eliminado exitosamente'
    });
  } catch (error) {
    console.error('Delete article error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar artículo'
    });
  }
}

// Like article
export async function likeArticle(req, res) {
  try {
    const { id } = req.params;

    const article = await queryOne('SELECT * FROM cms_articles WHERE id = ?', [id]);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Artículo no encontrado'
      });
    }

    await query('UPDATE cms_articles SET likes = likes + 1 WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Like agregado',
      data: {
        likes: article.likes + 1
      }
    });
  } catch (error) {
    console.error('Like article error:', error);
    res.status(500).json({
      success: false,
      message: 'Error al dar like'
    });
  }
}

export default {
  getArticles,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
  likeArticle
};
